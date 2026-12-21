import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSession } from '@/modules/auth'
import { calendarApi, calendarKeys } from '../api/calendar.api'

/** Your Google Calendar connection for the active organization: connect and disconnect. */
export function useCalendarConnection(enabled: boolean) {
  const queryClient = useQueryClient()
  const { organization } = useSession()
  const key = calendarKeys.connection(organization?.id)

  const connection = useQuery({
    queryKey: key,
    queryFn: calendarApi.connection,
    enabled: enabled && !!organization,
  })
  const connect = useMutation({
    mutationFn: calendarApi.connect,
    onSuccess: ({ authorization_url }) => window.location.assign(authorization_url),
    // Leaves for Google; the button spins and the dialog shows any error.
    meta: { pending: false, success: false, error: false },
  })
  const disconnect = useMutation({
    mutationFn: calendarApi.disconnect,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: key }),
    meta: { pending: false, success: 'feedback.calendar.disconnected', error: false },
  })

  return { connection, connect, disconnect }
}
