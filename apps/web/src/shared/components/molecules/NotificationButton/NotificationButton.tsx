import { Bell } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { IconButton } from '../../atoms'

export interface NotificationButtonProps extends Omit<ComponentProps<'button'>, 'aria-label'> {
  unread?: number
}

/** Bell icon with a red dot when there is something unread. Props pass through (menu trigger). */
export function NotificationButton({ unread = 0, ...props }: NotificationButtonProps) {
  const { t } = useTranslation()
  return (
    <IconButton aria-label={t('common.notifications', { count: unread })} {...props}>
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
