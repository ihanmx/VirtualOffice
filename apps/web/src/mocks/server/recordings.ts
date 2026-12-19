/**
 * MOCK BACKEND STATE — recordings and the Drive connection per organization (SRS §8), kept in
 * localStorage (`vo.mock.server.recordings`). What Laravel's queue worker does is simulated by
 * `advance()`, run on every request: a finalized recording waits as Pending until Drive is
 * connected, uploads (resumable, with progress), retries temporary failures with backoff, and
 * fails on revoked access or a full Drive (then admins are alerted).
 *
 * Scenarios to try (docs/api/recordings-contract.md §5):
 * - every second recording hits one temporary failure at 35% → Retrying → Uploaded (same file id)
 * - a folder name containing "full" → Drive storage full → Failed + admin alert
 * - disconnecting Drive during an upload → access revoked → Failed + admin alert
 */
import { driveConnection, recordings as seedRecordings } from '@/mocks/recordings.mock'

export type UploadState = 'recording' | 'queued' | 'uploading' | 'retrying' | 'uploaded' | 'failed'
export type DriveState = 'connected' | 'expired' | 'error' | 'disconnected'

export interface StoredRecording {
  id: string
  title: string
  host: string
  hostId: string
  room: string
  startedAt: number
  stoppedAt?: number
  state: UploadState
  progress: number
  attempt: number
  /** When the current phase began (upload progress is measured from here). */
  since: number
  /** Progress when the current upload attempt began (resumable upload). */
  from: number
  retryAt?: number
  /** One temporary failure during the first attempt (simulated network error). */
  transient: boolean
  error?: string
  driveFileId?: string
  /** Seed rows: fixed duration / size. */
  durationMin?: number
  sizeBytes?: number
}

export interface StoredDrive {
  state: DriveState
  account: string
  folder: string
}

interface Db {
  seq: number
  organizations: Record<string, { drive: StoredDrive; recordings: StoredRecording[] }>
}

export const MAX_ATTEMPTS = 5
/** A whole file uploads in this time (scaled down so it can be watched). */
const UPLOAD_MS = 12_000
const BACKOFF_MS = 4_000
const TRANSIENT_AT = 35
const MB = 1024 ** 2
const KEY = 'vo.mock.server.recordings'

function load(): Db {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Db>
    return { seq: stored.seq ?? 0, organizations: stored.organizations ?? {} }
  } catch {
    return { seq: 0, organizations: {} }
  }
}

function save(db: Db): void {
  localStorage.setItem(KEY, JSON.stringify(db))
}

function organization(db: Db, organizationId: string) {
  const existing = db.organizations[organizationId]
  if (existing) return existing
  // Finished examples so the table isn't empty: two uploaded, one failed.
  const seeded = seedRecordings
    .filter((r) => r.upload.state === 'uploaded' || r.upload.state === 'failed')
    .map((r): StoredRecording => ({
      id: `${organizationId}-${r.id}`,
      title: r.title,
      host: r.host,
      hostId: '',
      room: '',
      startedAt: Date.parse(`${r.date}T15:00:00Z`),
      stoppedAt: Date.parse(`${r.date}T15:00:00Z`) + r.durationMin * 60_000,
      state: r.upload.state,
      progress: r.upload.state === 'uploaded' ? 100 : 0,
      attempt: r.upload.state === 'failed' ? MAX_ATTEMPTS : 1,
      since: 0,
      from: 0,
      transient: false,
      error: r.upload.state === 'failed' ? 'drive_full' : undefined,
      driveFileId: r.upload.state === 'uploaded' ? `drive-${organizationId}-${r.id}` : undefined,
      durationMin: r.durationMin,
      sizeBytes: r.sizeBytes,
    }))
  const created = {
    drive: { ...driveConnection, state: 'connected' as DriveState },
    recordings: seeded,
  }
  db.organizations[organizationId] = created
  return created
}

export type FailureListener = (organizationId: string, recording: StoredRecording) => void

/** The upload worker: move every recording of the organization forward to `now`. */
function advance(db: Db, organizationId: string, now: number, onFailed: FailureListener): boolean {
  const org = organization(db, organizationId)
  const { drive } = org
  let changed = false
  const fail = (recording: StoredRecording, error: string) => {
    recording.state = 'failed'
    recording.error = error
    recording.since = now
    onFailed(organizationId, recording)
  }
  for (const recording of org.recordings) {
    const before = JSON.stringify(recording)
    if (recording.state === 'queued') {
      recording.error = drive.state === 'connected' ? undefined : 'waiting_for_drive'
      if (drive.state === 'connected') {
        recording.state = 'uploading'
        recording.attempt += 1
        recording.since = now
        recording.from = recording.progress
      }
    } else if (recording.state === 'retrying' && now >= (recording.retryAt ?? 0)) {
      recording.state = 'uploading'
      recording.attempt += 1
      recording.since = recording.retryAt ?? now
      recording.from = recording.progress
      recording.retryAt = undefined
    }
    if (recording.state === 'uploading') {
      const progress = Math.min(100, recording.from + ((now - recording.since) / UPLOAD_MS) * 100)
      if (drive.state !== 'connected') {
        fail(recording, 'drive_revoked')
      } else if (/full/i.test(drive.folder) && progress >= 10) {
        recording.progress = 10
        fail(recording, 'drive_full')
      } else if (recording.transient && recording.attempt === 1 && progress >= TRANSIENT_AT) {
        recording.state = 'retrying'
        recording.progress = TRANSIENT_AT
        recording.retryAt = now + BACKOFF_MS * 2 ** (recording.attempt - 1)
      } else if (progress >= 100) {
        recording.state = 'uploaded'
        recording.progress = 100
        // A stable id per recording: a retry resumes the same file, never a duplicate.
        recording.driveFileId = `drive-${recording.id}`
        recording.error = undefined
      } else {
        recording.progress = Math.floor(progress)
      }
    }
    if (JSON.stringify(recording) !== before) changed = true
  }
  return changed
}

/** Read-modify-write of one organization, after running the worker. */
export function withRecordings<T>(
  organizationId: string,
  now: number,
  onFailed: FailureListener,
  change: (org: { drive: StoredDrive; recordings: StoredRecording[] }, db: Db) => T,
): T {
  const db = load()
  advance(db, organizationId, now, onFailed)
  const result = change(organization(db, organizationId), db)
  save(db)
  return result
}

export function nextRecordingId(db: Db): { id: string; transient: boolean } {
  db.seq += 1
  return { id: `rec-${Date.now().toString(36)}-${db.seq}`, transient: db.seq % 2 === 0 }
}

/** API shape (docs/api/recordings-contract.md §2). */
export function toRecordingDto(recording: StoredRecording, now: number) {
  const end = recording.stoppedAt ?? now
  const durationMin =
    recording.durationMin ?? Math.max(1, Math.round((end - recording.startedAt) / 60_000))
  return {
    id: recording.id,
    title: recording.title,
    host: recording.host,
    room: recording.room,
    started_at: new Date(recording.startedAt).toISOString(),
    duration_min: durationMin,
    size_bytes: recording.sizeBytes ?? durationMin * 12 * MB,
    upload: {
      state: recording.state,
      progress: recording.progress,
      attempt: recording.attempt,
      max_attempts: MAX_ATTEMPTS,
      retry_in_sec: recording.retryAt
        ? Math.max(0, Math.ceil((recording.retryAt - now) / 1000))
        : null,
      error: recording.error ?? null,
    },
    drive_file_id: recording.driveFileId ?? null,
    drive_url: recording.driveFileId
      ? `https://drive.google.com/file/d/${recording.driveFileId}/view`
      : null,
  }
}
