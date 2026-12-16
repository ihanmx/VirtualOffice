import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export type StatTone = 'default' | 'warning' | 'error' | 'highlight'

const labelTones: Record<StatTone, string> = {
  default: 'text-fg-default',
  warning: 'text-fg-warning',
  error: 'text-fg-error',
  highlight: 'text-fg-inverse',
}

export interface StatCardProps {
  label: string
  value: ReactNode
  /** Line under the value: a trend, a caption… */
  footnote?: ReactNode
  /** `highlight` = brand gradient card with light text. */
  tone?: StatTone
  className?: string
}

/** KPI tile: label, big number, footnote. */
export function StatCard({ label, value, footnote, tone = 'default', className }: StatCardProps) {
  const highlight = tone === 'highlight'
  return (
    <article
      className={cn(
        'flex flex-col gap-3 rounded-24 p-4 py-8',
        highlight ? 'bg-brand-gradient-cool text-fg-inverse' : 'bg-surface',
        className,
      )}
    >
      <p className={cn('text-body-1', labelTones[tone])}>{label}</p>
      <p className={cn('text-h3 font-bold', highlight ? 'text-fg-inverse' : 'text-fg-default')}>
        {value}
      </p>
      {footnote && (
        <div className={cn('text-body-1', highlight ? 'text-fg-inverse' : 'text-fg-default')}>
          {footnote}
        </div>
      )}
    </article>
  )
}
