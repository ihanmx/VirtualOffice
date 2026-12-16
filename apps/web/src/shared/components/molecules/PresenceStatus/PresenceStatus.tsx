import { useTranslation } from 'react-i18next'
import type { PresenceState } from '@/shared/types/presence'
import { cn } from '@/shared/utils/cn'

const dots: Record<PresenceState, string> = {
  online: 'bg-success',
  away: 'bg-presence-away',
  busy: 'bg-error',
  offline: 'bg-fg-muted',
}

/** Presence dot + label: "Online", "Away", "In a meeting", "Offline". */
export function PresenceStatus({ state, className }: { state: PresenceState; className?: string }) {
  const { t } = useTranslation()
  return (
    <span className={cn('inline-flex items-center gap-2 whitespace-nowrap', className)}>
      <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', dots[state])} />
      {t(`presence.${state}`)}
    </span>
  )
}
