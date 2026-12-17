export type UploadState = 'uploaded' | 'uploading' | 'retrying' | 'failed' | 'queued'

export interface RecordingUpload {
  state: UploadState
  /** 0–100 while uploading / retrying. */
  progress?: number
  attempt?: number
  maxAttempts?: number
  retryInSec?: number
  /** i18n key of the failure reason. */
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

/** The organization's Google Drive connection (SRS §8). */
export interface DriveConnection {
  connected: boolean
  account: string
  folder: string
}
