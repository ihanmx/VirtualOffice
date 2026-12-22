import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Spinner } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'

/** What the server is still doing with the item a card shows. */
export type PendingState = 'creating' | 'saving' | 'deleting'

export interface PendingCardProps {
  /** Waiting for the server: drawn see-through and pulsing, with what is happening. */
  pending?: PendingState
  className?: string
  children: ReactNode
}

/** Card frame for items created, edited and deleted in place (rooms, teams). */
export function PendingCard({ pending, className, children }: PendingCardProps) {
  const { t } = useTranslation()
  return (
    <article
      aria-busy={pending ? true : undefined}
      className={cn(
        'relative overflow-hidden rounded-24 border border-line-strong bg-surface',
        pending && 'pointer-events-none animate-pulse opacity-60 motion-reduce:animate-none',
        className,
      )}
    >
      {pending && (
        <span className="absolute end-3 top-3 z-10 flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-body-4 font-semibold text-fg-default shadow-sm">
          <Spinner size="sm" />
          {t(`feedback.pending.${pending}`)}
        </span>
      )}
      {children}
    </article>
  )
}
