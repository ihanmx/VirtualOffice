import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from '@/modules/auth'
import type { CallControl, CallControlsProps } from '@/shared/components/molecules'
import { recordingsApi, recordingsKeys } from '../api/recordings.api'

const RECORDER_ROLES = new Set(['org_admin', 'super_admin', 'mentor'])

type Controls = Omit<CallControlsProps, 'onLeave'>

/**
 * The office Record button (SRS §8.2): admins and mentors start recording the room they are in;
 * the world server then shows the recording notice to everyone there. `recordingHere` comes from
 * the world (any recording running in your room, whoever started it).
 */
export function useOfficeRecording(
  room: { id: string; name: string },
  recordingHere: { id: string; by: string } | null,
) {
  const queryClient = useQueryClient()
  const { role } = useSession()
  const onSettled = () => void queryClient.invalidateQueries({ queryKey: recordingsKeys.all })
  const start = useMutation({ mutationFn: recordingsApi.start, onSettled })
  const stop = useMutation({ mutationFn: recordingsApi.stop, onSettled })
  const canRecord = !!role && RECORDER_ROLES.has(role)
  const pending = start.isPending || stop.isPending

  const toggle = (on: boolean) => {
    if (on && !recordingHere) start.mutate(room)
    if (!on && recordingHere) stop.mutate(recordingHere.id)
  }

  /** Adds the Record button to the call toolbar's controls. */
  const withRecordControl = (controls: Controls): Controls => ({
    ...controls,
    state: { ...controls.state, record: !!recordingHere },
    disabled: { ...controls.disabled, record: !canRecord || pending },
    onToggle: (control: CallControl, on: boolean) =>
      control === 'record' ? toggle(on) : controls.onToggle?.(control, on),
  })

  return {
    recordingHere,
    withRecordControl,
    failed: start.isError || stop.isError,
  }
}
