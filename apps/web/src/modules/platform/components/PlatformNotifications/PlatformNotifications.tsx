import { useTranslation } from 'react-i18next'
import { generatePath, useNavigate } from 'react-router'
import { useLocalStorage } from 'usehooks-ts'
import { paths } from '@/app/router/paths'
import { useSession } from '@/modules/auth'
import { NotificationsPopover } from '@/shared/components/organisms'
import { useNow } from '@/shared/hooks/useNow'
import { isolate } from '@/shared/utils/bidi'
import { formatRelativeTime } from '@/shared/utils/relativeTime'
import { useContactMessages } from '../../hooks/useContactMessages'
import { useOrganizations } from '../../hooks/useOrganizations'

/**
 * The platform admin's bell. The backend only notifies organization members, so it lists what waits
 * for an answer: new companies and website messages (the same requests as the menu's counts). What
 * was read is remembered in this browser.
 */
export function PlatformNotifications() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const now = useNow()
  const { user } = useSession()
  const companies = useOrganizations('pending')
  const messages = useContactMessages('open')
  const [read, setRead] = useLocalStorage<string[]>(`vo.platform.read.${user?.id ?? ''}`, [])

  const waiting = [
    ...(companies.data ?? []).map(({ id, name, created_at }) => ({
      id: `company-${id}`,
      title: t('notifications.kinds.company_waiting.title', { name: isolate(name) }),
      body: t('notifications.kinds.company_waiting.body'),
      at: created_at,
      href: generatePath(paths.platform.organization, { organizationId: id }),
    })),
    ...messages.items.map(({ id, name, organization, email, message, created_at }) => ({
      id: `message-${id}`,
      title: t('notifications.kinds.website_message.title', {
        name: isolate(name || organization || email || '—'),
      }),
      body: message?.slice(0, 100),
      at: created_at,
      href: paths.platform.messages,
    })),
  ].sort((a, b) => (b.at ?? '').localeCompare(a.at ?? ''))

  const items = waiting.map(({ at, ...item }) => ({
    ...item,
    time: at ? formatRelativeTime(new Date(at), now, i18n.language) : '',
    unread: !read.includes(item.id),
  }))
  /** Forgets the ones that were answered. */
  const markRead = (ids: string[]) =>
    setRead(items.filter(({ id, unread }) => !unread || ids.includes(id)).map(({ id }) => id))

  return (
    <NotificationsPopover
      items={items}
      unread={items.filter((item) => item.unread).length}
      loading={companies.isPending || messages.isPending}
      failed={(companies.isError && !companies.data) || messages.isError}
      onOpen={(item) => {
        markRead([item.id])
        if (item.href) void navigate(item.href)
      }}
      onMarkAllRead={() => markRead(items.map(({ id }) => id))}
    />
  )
}
