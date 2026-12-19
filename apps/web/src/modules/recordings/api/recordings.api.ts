import { z } from 'zod'
import { ApiClient } from '@/services/api'
import {
  driveConnectSchema,
  driveDtoSchema,
  recordingDtoSchema,
  type DriveDto,
  type RecordingDto,
} from '../schema/recordings.schema'

/** Recordings + Google Drive (docs/api/recordings-contract.md). */
export const recordingsKeys = {
  all: ['recordings'] as const,
  list: ['recordings', 'list'] as const,
  drive: ['recordings', 'drive'] as const,
}

export const recordingsApi = {
  list(): Promise<RecordingDto[]> {
    return ApiClient.get('/recordings', { schema: z.array(recordingDtoSchema) })
  },
  /** Start recording the room you are in (admins and mentors). */
  start(room: { id: string; name: string }): Promise<RecordingDto> {
    return ApiClient.post(
      '/recordings',
      { room: room.id, room_name: room.name },
      { schema: recordingDtoSchema },
    )
  },
  stop(id: string): Promise<RecordingDto> {
    return ApiClient.post(`/recordings/${encodeURIComponent(id)}/stop`, undefined, {
      schema: recordingDtoSchema,
    })
  },
  retry(id: string): Promise<RecordingDto> {
    return ApiClient.post(`/recordings/${encodeURIComponent(id)}/retry`, undefined, {
      schema: recordingDtoSchema,
    })
  },
}

export const driveApi = {
  get(): Promise<DriveDto> {
    return ApiClient.get('/drive', { schema: driveDtoSchema })
  },
  /** Laravel answers with Google's consent URL (OAuth 2.0, scope drive.file). */
  connect(): Promise<{ redirect_url: string | null }> {
    return ApiClient.post('/drive/connect', undefined, { schema: driveConnectSchema })
  },
  setFolder(folder: string): Promise<DriveDto> {
    return ApiClient.put('/drive/folder', { folder }, { schema: driveDtoSchema })
  },
  disconnect(): Promise<void> {
    return ApiClient.delete('/drive')
  },
}
