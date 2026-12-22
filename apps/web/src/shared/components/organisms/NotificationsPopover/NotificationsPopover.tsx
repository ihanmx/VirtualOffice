import { Popover } from 'radix-ui'
import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils/cn'
import { buttonVariants, Skeleton } from '../../atoms'
import { NotificationButton } from '../../molecules'

export interface NotificationItem {
  id: string
  title: string
  body?: string
  /** Already formatted, e.g. "5 minutes ago". */
  time: string
  unread: boolean
  /** The page it is about; clicking the notification goes there. */
  href?: string
}

export interface NotificationsPopoverProps {
  items: NotificationItem[]
  unread: number
  /** A notification was clicked (mark it read, go to its page); the panel closes. */
  onOpen: (item: NotificationItem) => void
  onMarkAllRead: () => void
  /** Under the list, e.g. "Turn on desktop alerts". */
  footer?: ReactNode
  loading?: boolean
  failed?: boolean
}

/** The bell and its panel: latest notifications, newest first; click one to open what it's about. */
export function NotificationsPopover({
  items,
  unread,
  onOpen,
  onMarkAllRead,
  footer,
  loading = false,
  failed = false,
}: NotificationsPopoverProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  const status = loading ? (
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
  ) : failed ? (
    <p role="alert" className="px-4 py-10 text-center text-body-2 text-fg-slate">
      {t('notifications.loadFailed')}
    </p>
  ) : undefined

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <NotificationButton unread={unread} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={12}
          className="z-50 flex max-h-[min(32rem,var(--radix-popover-content-available-height))] w-[min(24rem,calc(100vw-1.5rem))] flex-col rounded-16 border border-line-strong bg-surface shadow-lg"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line-subtle px-4 py-3">
            <h2 className="text-body-1 font-semibold text-fg-default">
              {t('notifications.title')}
            </h2>
            {unread > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className={cn(buttonVariants({ variant: 'link' }), 'text-body-3')}
              >
                {t('notifications.markAllRead')}
              </button>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {status ??
              (items.length === 0 ? (
                <p className="px-4 py-10 text-center text-body-2 text-fg-slate">
                  {t('notifications.empty')}
                </p>
              ) : (
                <ul>
                  {items.map((item) => (
                    <li key={item.id} className="border-b border-line-subtle last:border-b-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (item.href) setOpen(false)
                          onOpen(item)
                        }}
                        className={cn(
                          'flex w-full cursor-pointer gap-3 px-4 py-3 text-start transition-colors hover:bg-background',
                          item.unread && 'bg-background-primary/40',
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'mt-1.5 size-2 shrink-0 rounded-full',
                            item.unread ? 'bg-fg-primary' : 'bg-transparent',
                          )}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-body-2 text-fg-default">
                            {item.title}
                            {item.unread && (
                              <span className="sr-only"> ({t('notifications.unread')})</span>
                            )}
                          </span>
                          {item.body && (
                            <span className="mt-0.5 block text-body-3 text-fg-slate">
                              {item.body}
                            </span>
                          )}
                          <span className="mt-1 block text-body-4 text-fg-muted">{item.time}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ))}
          </div>

          {footer && <div className="border-t border-line-subtle px-4 py-3">{footer}</div>}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
