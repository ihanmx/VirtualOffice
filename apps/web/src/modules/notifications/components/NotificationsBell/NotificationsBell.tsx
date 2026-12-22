import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useSession } from '@/modules/auth'
import { buttonVariants } from '@/shared/components/atoms'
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

  return (
    <NotificationsPopover
      unread={unread}
      loading={query.isPending}
      failed={query.isError && !query.data}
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
