import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useSession } from '@/modules/auth'
import { buttonVariants, Skeleton } from '@/shared/components/atoms'
import { NotificationsPopover } from '@/shared/components/organisms'
import { useNow } from '@/shared/hooks/useNow'
import { cn } from '@/shared/utils/cn'
import { formatRelativeTime } from '@/shared/utils/relativeTime'
import { useNotifications } from '../../hooks/useNotifications'
import { notificationLink } from '../../utils/notificationLink'
import { notificationText } from '../../utils/notificationText'

const canAskDesktop = () =>
  typeof Notification !== 'undefined' && Notification.permission === 'default'

/** The top-bar bell: live notifications, mark read, optional desktop alerts. */
export function NotificationsBell() {
  const { t, i18n } = useTranslation()
  const { query, items, unread, markRead, markAllRead } = useNotifications()
  const { membership } = useSession()
  const navigate = useNavigate()
  const now = useNow()
  const [askDesktop, setAskDesktop] = useState(canAskDesktop)

  const status = query.isPending ? (
    <div role="status" aria-busy="true" className="flex flex-col gap-4 p-4">
      <span className="sr-only">{t('notifications.loading')}</span>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  ) : query.isError ? (
    <p role="alert" className="px-4 py-10 text-center text-body-2 text-fg-slate">
      {t('notifications.loadFailed')}
    </p>
  ) : undefined

  return (
    <NotificationsPopover
      unread={unread}
      status={status}
      onOpen={(item) => {
        if (item.unread) markRead(item.id)
        if (item.href) void navigate(item.href)
      }}
      onMarkAllRead={markAllRead}
      items={items.map((n) => ({
        id: n.id,
        ...notificationText(t, n.data),
        time: formatRelativeTime(new Date(n.created_at), now, i18n.language),
        unread: !n.read_at,
        href: notificationLink(n.data.kind, n.subjectId, membership?.role),
      }))}
      footer={
        askDesktop ? (
          <button
            type="button"
            className={cn(buttonVariants({ variant: 'link' }), 'text-body-3')}
            onClick={() =>
              void Notification.requestPermission().then(() => setAskDesktop(canAskDesktop()))
            }
          >
            {t('notifications.enableDesktop')}
          </button>
        ) : undefined
      }
    />
  )
}
