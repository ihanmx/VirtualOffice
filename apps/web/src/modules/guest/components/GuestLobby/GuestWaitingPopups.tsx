import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { UserRound, X } from 'lucide-react'
import { Button } from '@/shared/components/atoms'
import type { WaitingGuest } from '../../schema/guest.schema'

interface GuestWaitingPopupsProps {
  guests: WaitingGuest[]
  busy: boolean
  onAdmit: (id: string) => void
  onDeny: (id: string) => void
}

/**
 * Hosts: a card in the top corner for each guest at the door, so a host sees them wherever they
 * are on the page. A card goes away once the host lets the guest in, refuses or hides it; the
 * waiting list below the office still has every guest.
 */
export function GuestWaitingPopups({ guests, busy, onAdmit, onDeny }: GuestWaitingPopupsProps) {
  const { t } = useTranslation()
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  const hide = (id: string) => setHidden((ids) => new Set(ids).add(id))
  const shown = guests.filter((guest) => !hidden.has(guest.id))
  if (!shown.length) return null

  return createPortal(
    <div
      role="region"
      aria-label={t('guests.waitingTitle', { count: shown.length })}
      className="fixed end-4 top-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-3"
    >
      {shown.map((guest) => (
        <div
          key={guest.id}
          role="alert"
          className="flex gap-3 rounded-16 border border-line-strong bg-surface-elevated p-4 shadow-xl"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-sunken text-fg-muted">
            <UserRound className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-body-3 font-semibold text-fg-default">
              {t('guests.atDoor', { name: guest.display_name })}
            </p>
            <p className="truncate text-body-4 text-fg-muted">
              {[guest.room?.name, guest.link?.label].filter(Boolean).join(' · ')}
            </p>
            <div className="mt-3 flex gap-2">
              <Button
                size="md"
                className="px-4"
                disabled={busy}
                onClick={() => {
                  hide(guest.id)
                  onAdmit(guest.id)
                }}
              >
                {t('guests.admit')}
              </Button>
              <Button
                variant="neutral"
                size="md"
                className="border-line-strong px-4"
                disabled={busy}
                onClick={() => {
                  hide(guest.id)
                  onDeny(guest.id)
                }}
              >
                {t('guests.deny')}
              </Button>
            </div>
          </div>
          <button
            type="button"
            className="-me-1 -mt-1 size-7 shrink-0 rounded-full text-fg-muted hover:bg-surface-sunken hover:text-fg-default"
            aria-label={t('guests.hide')}
            onClick={() => hide(guest.id)}
          >
            <X className="mx-auto size-4" aria-hidden />
          </button>
        </div>
      ))}
    </div>,
    document.body,
  )
}
