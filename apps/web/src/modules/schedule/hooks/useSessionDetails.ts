import { useQuery } from '@tanstack/react-query'
import { toRecording } from '@/modules/recordings'
import { sessionsApi, sessionsKeys, type SessionDetailsDto } from '../api/sessions.api'

const toDetails = (session: SessionDetailsDto) => ({
  ...session,
  recordings: session.recordings.map((recording) => toRecording(recording)),
})

/** One session with its room and the recordings you may see. */
export function useSessionDetails(id: string) {
  return useQuery({
    queryKey: sessionsKeys.detail(id),
    queryFn: () => sessionsApi.get(id),
    select: toDetails,
  })
}
