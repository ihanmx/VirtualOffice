import { useTranslation } from 'react-i18next'
import type { SessionColor } from '@/shared/types/schedule'
import { cn } from '@/shared/utils/cn'
import { formatClockRange } from '@/shared/utils/dates'
import { SESSION_COLORS } from '@/shared/utils/sessionColors'

export interface SessionLabelProps {
  title: string
  start: string
  end: string
  place: string
  color: SessionColor
  className?: string
}

/** Coloured bar + session title + "6:00 PM – 10:00 PM, Studio A". */
export function SessionLabel({ title, start, end, place, color, className }: SessionLabelProps) {
  const { t, i18n } = useTranslation()
  return (
    <div className={cn('flex items-stretch gap-3', className)}>
      <span
        aria-hidden="true"
        className="w-1 shrink-0 rounded-full"
        style={{ backgroundColor: SESSION_COLORS[color] }}
      />
      <div className="min-w-0">
        <p className="text-body-2 text-fg-default">{title}</p>
        <p className="mt-0.5 text-body-2 text-fg-slate">
          {t('mentor.sessionWhen', {
            time: formatClockRange(start, end, i18n.language),
            place,
          })}
        </p>
      </div>
    </div>
  )
}
