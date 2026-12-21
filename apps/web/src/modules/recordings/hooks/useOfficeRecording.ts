import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useSession } from '@/modules/auth'
import type { CallControl, CallControlsProps } from '@/shared/components/molecules'
import { recordingsApi, recordingsKeys } from '../api/recordings.api'
import type { RecordingDto } from '../schema/recordings.schema'
import { useRecordingRows } from './useRecordings'

const RECORDER_ROLES = new Set(['org_admin', 'super_admin', 'mentor'])

type Controls = Omit<CallControlsProps, 'onLeave'>

/**
 * The office Record button (SRS §8.2): admins and mentors record the meeting room they are in.
 * `recordingHere` (the notice) is a running recording of that room in the recordings list; members
 * who may not list it (the backend shows others only their own sessions' recordings) see no notice.
 */
export function useOfficeRecording(workspaceId: string | null, room: { id: string; name: string }) {
  const queryClient = useQueryClient()
  const { role } = useSession()
  const here = useCallback(
    (rows: RecordingDto[]) => {
      const row = rows.find(
        (item) =>
          item.status === 'recording' &&
          item.workspace_id === workspaceId &&
          !!room.id &&
          item.room_id === room.id,
      )
      return row ? { id: row.id, by: row.started_by?.name ?? '' } : null
    },
    [workspaceId, room.id],
  )
  const recordingHere = useRecordingRows(here).data ?? null

  const onSettled = () => void queryClient.invalidateQueries({ queryKey: recordingsKeys.all })
  // The record button spins, then shows the recording; the notice badge shows any error.
  const start = useMutation({
    mutationFn: recordingsApi.start,
    onSettled,
    meta: { pending: false, success: 'feedback.recordings.started', error: false },
  })
  const stop = useMutation({
    mutationFn: recordingsApi.stop,
    onSettled,
    meta: { pending: false, success: 'feedback.recordings.stopped', error: false },
  })
  // Only meeting rooms can be recorded (not the open area).
  const canRecord = !!role && RECORDER_ROLES.has(role) && !!workspaceId && !!room.id
  const pending = start.isPending || stop.isPending

  const toggle = (on: boolean) => {
    if (on && !recordingHere && workspaceId && room.id)
      start.mutate({ workspaceId, roomId: room.id })
    if (!on && recordingHere) stop.mutate(recordingHere.id)
  }

  /** Adds the Record button to the call toolbar's controls. */
  const withRecordControl = (controls: Controls): Controls => ({
    ...controls,
    state: { ...controls.state, record: !!recordingHere },
    disabled: { ...controls.disabled, record: !canRecord || pending },
    pending: { ...controls.pending, record: pending },
    onToggle: (control: CallControl, on: boolean) =>
      control === 'record' ? toggle(on) : controls.onToggle?.(control, on),
  })

  return {
    recordingHere,
    withRecordControl,
    /** The backend's reason when starting or stopping failed (e.g. Google Drive not connected). */
    failed: (start.error ?? stop.error)?.message ?? null,
  }
}
