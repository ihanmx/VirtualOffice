/** SRS §8.4 statuses, plus `recording` while the meeting is still being recorded. */
export type UploadState = 'recording' | 'queued' | 'uploading' | 'retrying' | 'uploaded' | 'failed'

export interface RecordingUpload {
  state: UploadState
  /** 0–100 while uploading / retrying. */
  progress?: number
  attempt?: number
  maxAttempts?: number
  retryInSec?: number
  /** i18n key of the failure reason (or why it waits). */
  errorKey?: string
}

/** A session recording on its way to (or in) the organization's Drive folder. */
export interface Recording {
  id: string
  title: string
  /** ISO date of the session. */
  date: string
  host: string
  durationMin: number
  sizeBytes: number
  upload: RecordingUpload
  driveUrl?: string
}

/** Connected, Expired or Error (SRS §8.1), or not connected yet. */
export type DriveState = 'connected' | 'expired' | 'error' | 'disconnected'

/** The organization's Google Drive connection (SRS §8). */
export interface DriveConnection {
  connected: boolean
  state?: DriveState
  account: string
  folder: string
}
