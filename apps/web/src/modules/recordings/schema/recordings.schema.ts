import { z } from 'zod'

/** docs/api/recordings-contract.md §2 */
export const recordingDtoSchema = z.object({
  id: z.string(),
  title: z.string(),
  host: z.string(),
  room: z.string(),
  started_at: z.string(),
  duration_min: z.number(),
  size_bytes: z.number(),
  upload: z.object({
    state: z.enum(['recording', 'queued', 'uploading', 'retrying', 'uploaded', 'failed']),
    progress: z.number(),
    attempt: z.number(),
    max_attempts: z.number(),
    retry_in_sec: z.number().nullable(),
    error: z.string().nullable(),
  }),
  drive_file_id: z.string().nullable(),
  drive_url: z.string().nullable(),
})

export const driveDtoSchema = z.object({
  state: z.enum(['connected', 'expired', 'error', 'disconnected']),
  account: z.string(),
  folder: z.string(),
})

export const driveConnectSchema = z.object({ redirect_url: z.string().nullable() })

export const folderFormSchema = z.object({
  folder: z
    .string()
    .trim()
    .min(1, 'recordings.folderDialog.required')
    .max(200, 'recordings.folderDialog.tooLong'),
})

export type RecordingDto = z.infer<typeof recordingDtoSchema>
export type DriveDto = z.infer<typeof driveDtoSchema>
export type FolderForm = z.infer<typeof folderFormSchema>
