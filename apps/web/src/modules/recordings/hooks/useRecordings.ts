import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSession } from '@/modules/auth'
import { useRealtimeEvent, useRealtimeStatus } from '@/shared/hooks/useRealtime'
import type { Recording } from '@/shared/types/recordings'
import { driveApi, recordingsApi, recordingsKeys } from '../api/recordings.api'
import { toDriveConnection, toRecording } from '../utils/recordings.mappers'

/** While an upload moves, refresh this often to show its progress. */
const PROGRESS_REFRESH_MS = 1_500
/** Only while the realtime connection is down. */
const FALLBACK_REFRESH_MS = 15_000

const moving = (recording: Recording) =>
  recording.upload.state === 'uploading' ||
  recording.upload.state === 'retrying' ||
  (recording.upload.state === 'queued' && !recording.upload.errorKey)

export const MANAGER_ROLES = new Set(['org_admin', 'super_admin'])

/**
 * The organization's recordings and Drive connection, live: the server announces
 * `recording.updated` on `organization.{id}.recordings` (docs/api/recordings-contract.md §3).
 */
export function useRecordings() {
  const queryClient = useQueryClient()
  const { organization, role } = useSession()
  const realtimeStatus = useRealtimeStatus()
  const organizationId = organization?.id
  const refresh = () => void queryClient.invalidateQueries({ queryKey: recordingsKeys.all })

  useRealtimeEvent(
    organizationId ? `organization.${organizationId}.recordings` : null,
    'recording.updated',
    { onEvent: refresh, onSubscribed: refresh },
  )
  const idleRefresh = realtimeStatus === 'connected' ? false : FALLBACK_REFRESH_MS

  const recordings = useQuery({
    queryKey: [...recordingsKeys.list, organizationId],
    queryFn: recordingsApi.list,
    select: (rows) => rows.map(toRecording),
    enabled: !!organizationId,
    refetchInterval: (query) =>
      query.state.data?.map(toRecording).some(moving) ? PROGRESS_REFRESH_MS : idleRefresh,
  })
  const drive = useQuery({
    queryKey: [...recordingsKeys.drive, organizationId],
    queryFn: driveApi.get,
    select: toDriveConnection,
    enabled: !!organizationId,
    refetchInterval: idleRefresh,
  })

  const onSettled = refresh
  const retry = useMutation({ mutationFn: recordingsApi.retry, onSettled })
  const connect = useMutation({
    mutationFn: driveApi.connect,
    onSuccess: ({ redirect_url }) => {
      // Google's consent screen; Laravel's callback brings the admin back here.
      if (redirect_url) window.location.assign(redirect_url)
    },
    onSettled,
  })
  const setFolder = useMutation({ mutationFn: driveApi.setFolder, onSettled })
  const disconnect = useMutation({ mutationFn: driveApi.disconnect, onSettled })

  return {
    recordings,
    drive,
    /** Drive settings and manual retry are for admins (the server checks too). */
    canManage: !!role && MANAGER_ROLES.has(role),
    retry,
    connect,
    setFolder,
    disconnect,
  }
}
