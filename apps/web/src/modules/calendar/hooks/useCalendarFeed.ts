import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSession } from '@/modules/auth'
import { downloadBlob } from '@/shared/utils/export'
import { calendarApi, calendarKeys } from '../api/calendar.api'

/** The user's private calendar link for the active organization, reset and download. */
export function useCalendarFeed(enabled: boolean) {
  const queryClient = useQueryClient()
  const { organization } = useSession()
  const key = calendarKeys.feed(organization?.id)

  const feed = useQuery({
    queryKey: key,
    queryFn: calendarApi.feed,
    enabled: enabled && !!organization,
    staleTime: Infinity,
  })
  const reset = useMutation({
    mutationFn: calendarApi.reset,
    onSuccess: (data) => queryClient.setQueryData(key, data),
  })
  const download = useMutation({
    mutationFn: async (url: string) =>
      downloadBlob(await calendarApi.download(url), 'cirvo-sessions.ics'),
  })

  return { feed, reset, download, calendarName: `${organization?.name ?? 'cirvo'} sessions` }
}
