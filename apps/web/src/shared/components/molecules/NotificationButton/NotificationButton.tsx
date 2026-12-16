import { Bell } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { IconButton } from '../../atoms'

/** Bell icon with a red dot when there is something unread. */
export function NotificationButton({ unread = 0 }: { unread?: number }) {
  const { t } = useTranslation()
  return (
    <IconButton aria-label={t('common.notifications', { count: unread })}>
      <Bell aria-hidden="true" />
      {unread > 0 && (
        <span
          aria-hidden="true"
          className="absolute end-2 top-2 size-2 rounded-full bg-error ring-2 ring-background"
        />
      )}
    </IconButton>
  )
}
