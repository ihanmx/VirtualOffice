import { z } from 'zod'

/** RecordingResource (docs/api/backend/07-API-REFERENCE.md, "Recordings and Google integrations"). */
export const recordingDtoSchema = z
  .object({
    id: z.string(),
    workspace_id: z.string(),
    room_id: z.string(),
    room_name: z.string().default(''),
    started_by: z
      .object({ membership_id: z.string().nullish(), name: z.string().default('') })
      .nullish(),
    status: z.enum(['recording', 'ready', 'failed']).catch('ready'),
    started_at: z.string(),
    ended_at: z.string().nullish(),
    size_bytes: z.number().nullish(),
    duration_seconds: z.number().nullish(),
    upload_status: z
      .enum(['pending', 'uploading', 'uploaded', 'retrying', 'failed'])
      .nullish()
      .catch(null),
    upload_attempts: z.number().default(0),
    /** Bytes confirmed by Drive. */
    upload_progress: z.number().default(0),
    next_attempt_at: z.string().nullish(),
    last_error: z.string().nullish(),
    drive_url: z.string().nullish(),
  })
  .loose()

/** `GET /orgs/{org}/drive`: `{state: "disconnected"}` or the connected account and folder. */
export const driveDtoSchema = z
  .object({
    state: z.string(),
    account_email: z.string().nullish(),
    folder_name: z.string().nullish(),
    folder_url: z.string().nullish(),
    last_error: z.string().nullish(),
  })
  .loose()

export const driveConnectSchema = z.object({ authorization_url: z.string() }).loose()

export const folderFormSchema = z.object({
  folder: z
    .string()
    .trim()
    .min(1, 'recordings.folderDialog.required')
    .max(120, 'recordings.folderDialog.tooLong'),
})

export type RecordingDto = z.infer<typeof recordingDtoSchema>
export type DriveDto = z.infer<typeof driveDtoSchema>
export type FolderForm = z.infer<typeof folderFormSchema>
