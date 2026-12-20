import type { DriveConnection, DriveState, Recording, UploadState } from '@/shared/types/recordings'
import type { DriveDto, RecordingDto } from '../schema/recordings.schema'

/** API error codes (`last_error`) → text keys (src/locales, `recordings.errors`). */
const ERROR_KEYS: Record<string, string> = {
  drive_quota_exceeded: 'recordings.errors.driveFull',
  drive_access_revoked: 'recordings.errors.driveRevoked',
  drive_permission_denied: 'recordings.errors.driveRevoked',
  drive_not_connected: 'recordings.errors.waitingForDrive',
}

const uploadState = (dto: RecordingDto): UploadState => {
  if (dto.status === 'recording') return 'recording'
  if (dto.status === 'failed') return 'failed'
  if (!dto.upload_status || dto.upload_status === 'pending') return 'queued'
  return dto.upload_status
}

export function toRecording(dto: RecordingDto, now = Date.now()): Recording {
  const size = dto.size_bytes ?? 0
  const retryAt = dto.next_attempt_at ? Date.parse(dto.next_attempt_at) : NaN
  return {
    id: dto.id,
    title: dto.room_name,
    date: dto.started_at.slice(0, 10),
    host: dto.started_by?.name ?? '',
    durationMin: Math.round((dto.duration_seconds ?? 0) / 60),
    sizeBytes: size,
    upload: {
      state: uploadState(dto),
      progress: size ? Math.min(100, Math.round((dto.upload_progress / size) * 100)) : 0,
      attempt: dto.upload_attempts || undefined,
      retryInSec: retryAt > now ? Math.round((retryAt - now) / 1000) : undefined,
      errorKey: dto.last_error
        ? (ERROR_KEYS[dto.last_error] ?? 'recordings.errors.unknown')
        : undefined,
    },
    driveUrl: dto.drive_url ?? undefined,
  }
}

const DRIVE_STATES: DriveState[] = ['connected', 'expired', 'error', 'disconnected']

export function toDriveConnection(dto: DriveDto): DriveConnection {
  const state = DRIVE_STATES.includes(dto.state as DriveState) ? (dto.state as DriveState) : 'error'
  return {
    connected: state === 'connected',
    state,
    account: dto.account_email ?? '',
    folder: dto.folder_name ?? '',
  }
}
