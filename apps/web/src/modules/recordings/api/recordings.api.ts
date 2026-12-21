import { ApiClient, organizationContext } from '@/services/api'
import {
  driveConnectSchema,
  driveDtoSchema,
  recordingDtoSchema,
  type DriveDto,
  type RecordingDto,
} from '../schema/recordings.schema'

/** Recordings + Google Drive (docs/api/backend/07-API-REFERENCE.md). */
export const recordingsKeys = {
  all: ['recordings'] as const,
  list: ['recordings', 'list'] as const,
  drive: ['recordings', 'drive'] as const,
}

const org = (path: string) => organizationContext.path(path)
const recording = (id: string, path = '') => org(`/recordings/${encodeURIComponent(id)}${path}`)

export const recordingsApi = {
  list(): Promise<RecordingDto[]> {
    return ApiClient.getAll(org('/recordings'), { schema: recordingDtoSchema })
  },
  /** Start recording a meeting room (admins and admitted mentors; Drive must be connected). */
  start({ workspaceId, roomId }: { workspaceId: string; roomId: string }): Promise<RecordingDto> {
    return ApiClient.post(
      org(
        `/workspaces/${encodeURIComponent(workspaceId)}/rooms/${encodeURIComponent(roomId)}/recordings`,
      ),
      // The person starting it confirms that participants were told.
      { consent: true },
      { schema: recordingDtoSchema },
    )
  },
  stop(id: string): Promise<RecordingDto> {
    return ApiClient.post(recording(id, '/stop'), undefined, { schema: recordingDtoSchema })
  },
  retry(id: string): Promise<RecordingDto> {
    return ApiClient.post(recording(id, '/retry'), undefined, { schema: recordingDtoSchema })
  },
  /** Delete a recording (the file already in Drive stays there). */
  async remove(id: string): Promise<void> {
    await ApiClient.delete(recording(id, ''))
  },
}

export const driveApi = {
  get(): Promise<DriveDto> {
    return ApiClient.get(org('/drive'), { schema: driveDtoSchema })
  },
  /**
   * The backend answers with Google's consent URL; its callback sends the browser back to
   * `return_path` with `drive=connected` or `drive=error`. Choosing another folder is a reconnect.
   */
  connect(folderName?: string): Promise<{ authorization_url: string }> {
    return ApiClient.post(
      org('/drive/connect'),
      { folder_name: folderName, return_path: window.location.pathname },
      { schema: driveConnectSchema },
    )
  },
  disconnect(): Promise<void> {
    return ApiClient.delete(org('/drive'))
  },
}
