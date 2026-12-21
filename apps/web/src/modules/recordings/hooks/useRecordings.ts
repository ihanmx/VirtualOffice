import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSession } from '@/modules/auth'
import type { Recording } from '@/shared/types/recordings'
import { driveApi, recordingsApi, recordingsKeys } from '../api/recordings.api'
import type { RecordingDto } from '../schema/recordings.schema'
import { toDriveConnection, toRecording } from '../utils/recordings.mappers'

/** While an upload moves, refresh this often to show its progress. */
const PROGRESS_REFRESH_MS = 3_000
/** The backend has no realtime channel yet: poll. */
const IDLE_REFRESH_MS = 20_000

const moving = (recording: Recording) =>
  recording.upload.state === 'recording' ||
  recording.upload.state === 'uploading' ||
  recording.upload.state === 'retrying' ||
  (recording.upload.state === 'queued' && !recording.upload.errorKey)

export const MANAGER_ROLES = new Set(['org_admin', 'super_admin'])

/**
 * The recordings you may see (admins: all; others: the ones they started and those of their own
 * sessions), as backend rows. Shared by the recordings page, the office and the home pages.
 */
export function useRecordingRows<T = RecordingDto[]>(select?: (rows: RecordingDto[]) => T) {
  const { organization } = useSession()
  const organizationId = organization?.id
  return useQuery({
    queryKey: [...recordingsKeys.list, organizationId],
    queryFn: recordingsApi.list,
    select,
    enabled: !!organizationId,
    refetchInterval: (query) =>
      query.state.data?.map((row) => toRecording(row)).some(moving)
        ? PROGRESS_REFRESH_MS
        : IDLE_REFRESH_MS,
  })
}

const toRecordings = (rows: RecordingDto[]) => rows.map((row) => toRecording(row))

/** The recordings you may see, for the home pages. */
export const useRecordingList = () => useRecordingRows(toRecordings)

/** Admins: the Drive folder recordings go to, when Drive is connected (sidebar card). */
export function useDriveFolder(): string | undefined {
  const { organization, role } = useSession()
  const drive = useQuery({
    queryKey: [...recordingsKeys.drive, organization?.id],
    queryFn: driveApi.get,
    select: toDriveConnection,
    enabled: !!organization && !!role && MANAGER_ROLES.has(role),
    staleTime: 5 * 60_000,
  })
  return drive.data?.connected ? drive.data.folder : undefined
}

/** The organization's recordings and (admins) the Google Drive connection. */
export function useRecordings() {
  const queryClient = useQueryClient()
  const { organization, role } = useSession()
  const organizationId = organization?.id
  const canManage = !!role && MANAGER_ROLES.has(role)
  const refresh = () => void queryClient.invalidateQueries({ queryKey: recordingsKeys.all })

  const recordings = useRecordingRows(toRecordings)
  const drive = useQuery({
    queryKey: [...recordingsKeys.drive, organizationId],
    queryFn: driveApi.get,
    select: toDriveConnection,
    // Only admins may read the Drive connection.
    enabled: !!organizationId && canManage,
  })

  const onSettled = refresh
  const retry = useMutation({
    mutationFn: recordingsApi.retry,
    onSettled,
    meta: { pending: 'feedback.recordings.retrying', success: 'feedback.recordings.retried' },
  })
  // Google's consent screen; the backend's callback brings the admin back to this page.
  const goToGoogle = ({ authorization_url }: { authorization_url: string }) =>
    window.location.assign(authorization_url)
  const toGoogle = { pending: 'feedback.drive.opening', success: false } as const
  const connect = useMutation({
    mutationFn: () => driveApi.connect(),
    onSuccess: goToGoogle,
    meta: toGoogle,
  })
  /** Another folder means connecting again with that folder name. */
  const setFolder = useMutation({
    mutationFn: (folder: string) => driveApi.connect(folder),
    onSuccess: goToGoogle,
    meta: toGoogle,
  })
  const disconnect = useMutation({
    mutationFn: driveApi.disconnect,
    onSettled,
    meta: { success: 'feedback.drive.disconnected' },
  })
  const remove = useMutation({
    mutationFn: recordingsApi.remove,
    onSettled,
    meta: { pending: 'feedback.deleting', success: 'feedback.recordings.deleted' },
  })

  return { recordings, drive, canManage, retry, connect, setFolder, disconnect, remove }
}
