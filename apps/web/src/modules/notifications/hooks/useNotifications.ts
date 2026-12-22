import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { useRealtimeNotification } from '@/shared/hooks/useRealtime'
import { notificationKeys, notificationsApi } from '../api/notifications.api'
import type { AppNotification } from '../types/notification.types'
import { notificationText } from '../utils/notificationText'

const EMPTY: AppNotification[] = []

/** Desktop alert for a new notification while the tab is in the background (opt-in only). */
function showDesktopAlert(title: string, body?: string) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
  if (document.visibilityState === 'visible') return
  new Notification(title, { body, tag: 'cirvo' })
}

/**
 * The signed-in user's notifications: loaded from the API, new ones announced live on the
 * user's private channel (Laravel broadcast notifications), read state saved on the server.
 */
export function useNotifications() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { user } = useSession()

  const query = useQuery({
    queryKey: notificationKeys.all,
    queryFn: notificationsApi.list,
    enabled: !!user,
  })

  useRealtimeNotification<unknown>(user?.id ?? null, {
    // Catch up on anything sent while the channel was connecting.
    onSubscribed: () => void queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
    // The live event has another shape than the API: it only says that something new is there.
    onEvent: async () => {
      const known = queryClient.getQueryData<AppNotification[]>(notificationKeys.all)
      // A load already on its way may be older than the event.
      await queryClient.cancelQueries({ queryKey: notificationKeys.all })
      await queryClient.invalidateQueries({ queryKey: notificationKeys.all })
      const list = queryClient.getQueryData<AppNotification[]>(notificationKeys.all)
      const fresh = known && list?.find((n) => !n.read_at && !known.some(({ id }) => id === n.id))
      if (!fresh) return
      const { title, body } = notificationText(t, fresh.data)
      showDesktopAlert(title, body)
    },
  })

  const setRead = (ids: string[] | 'all') =>
    queryClient.setQueryData<AppNotification[]>(notificationKeys.all, (list = []) =>
      list.map((n) =>
        ids === 'all' || ids.includes(n.id)
          ? { ...n, read_at: n.read_at ?? new Date().toISOString() }
          : n,
      ),
    )

  const markRead = useMutation({
    mutationFn: notificationsApi.markRead,
    onMutate: (id) => setRead([id]),
    onError: () => void queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
    // Marked read at once; only a failure needs a notice.
    meta: { pending: false, success: false },
  })

  const markAllRead = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onMutate: () => setRead('all'),
    onError: () => void queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
    // Marked read at once; only a failure needs a notice.
    meta: { pending: false, success: false },
  })

  const items = query.data ?? EMPTY
  return {
    query,
    items,
    unread: items.filter((n) => !n.read_at).length,
    markRead: (id: string) => markRead.mutate(id),
    markAllRead: () => markAllRead.mutate(),
  }
}
