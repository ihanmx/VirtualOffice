import type { DriveConnection, Recording } from '@/shared/types/recordings'
import type { DriveDto, RecordingDto } from '../schema/recordings.schema'

/** API error codes → text keys (src/locales, `recordings.errors`). */
const ERROR_KEYS: Record<string, string> = {
  drive_full: 'recordings.errors.driveFull',
  drive_revoked: 'recordings.errors.driveRevoked',
  waiting_for_drive: 'recordings.errors.waitingForDrive',
}

export function toRecording(dto: RecordingDto): Recording {
  const { upload } = dto
  return {
    id: dto.id,
    title: dto.title,
    date: dto.started_at.slice(0, 10),
    host: dto.host,
    durationMin: dto.duration_min,
    sizeBytes: dto.size_bytes,
    upload: {
      state: upload.state,
      progress: upload.progress,
      attempt: upload.attempt,
      maxAttempts: upload.max_attempts,
      retryInSec: upload.retry_in_sec ?? undefined,
      errorKey: upload.error
        ? (ERROR_KEYS[upload.error] ?? 'recordings.errors.unknown')
        : undefined,
    },
    driveUrl: dto.drive_url ?? undefined,
  }
}

export function toDriveConnection(dto: DriveDto): DriveConnection {
  return {
    connected: dto.state === 'connected',
    state: dto.state,
    account: dto.account,
    folder: dto.folder,
  }
}
