import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { formatClockRange } from '@/shared/utils/dates'

export interface NextSessionCardProps {
  title: string
  /** "HH:mm", organization time zone. */
  start: string
  end: string
  startsInMin: number
  /** Third line: place, people, grace… */
  detail: string
  /** Buttons / links on the trailing side. */
  actions: ReactNode
}

/** Dark banner with your next session today and what you can do about it. */
export function NextSessionCard({
  title,
  start,
  end,
  startsInMin,
  detail,
  actions,
}: NextSessionCardProps) {
  const { t, i18n } = useTranslation()
  return (
    <section className="flex flex-wrap items-center justify-between gap-6 rounded-24 bg-brand-gradient-night-reverse px-6 py-8 text-fg-inverse">
      <div>
        <p className="text-body-2 text-fg-inverse/80">
          {t('session.nextIn', { count: startsInMin })}
        </p>
        <h2 className="mt-2 text-h6 font-bold">
          {t('session.nextTitle', {
            title,
            time: formatClockRange(start, end, i18n.language),
          })}
        </h2>
        <p className="mt-2 text-body-2 text-fg-inverse/80">{detail}</p>
      </div>
      <div className="flex flex-wrap gap-2">{actions}</div>
    </section>
  )
}
