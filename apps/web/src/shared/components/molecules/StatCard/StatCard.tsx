import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export type StatTone = 'default' | 'warning' | 'error' | 'highlight' | 'night'

const labelTones: Record<StatTone, string> = {
  default: 'text-fg-default',
  warning: 'text-fg-warning',
  error: 'text-fg-error',
  highlight: 'text-fg-inverse',
  night: 'text-fg-inverse',
}

const surfaces: Record<StatTone, string> = {
  default: 'bg-surface',
  warning: 'bg-surface',
  error: 'bg-surface',
  highlight: 'bg-brand-gradient-cool text-fg-inverse',
  night: 'bg-brand-gradient-night text-fg-inverse',
}

const sizes = {
  /** Overview KPIs. */
  lg: {
    card: 'gap-3 rounded-24 p-4 py-8',
    label: 'text-body-1',
    value: 'text-h3',
    foot: 'text-body-1',
  },
  /** Compact bordered tiles (Students). */
  sm: { card: 'gap-1 rounded-16 p-4', label: 'text-body-3', value: 'text-h4', foot: 'text-body-4' },
}

export interface StatCardProps {
  label: string
  value: ReactNode
  /** Line under the value: a trend, a caption… */
  footnote?: ReactNode
  /** `highlight` = brand gradient, `night` = dark navy → teal; both use light text. */
  tone?: StatTone
  size?: keyof typeof sizes
  className?: string
}

/** KPI tile: label, big number, footnote. */
export function StatCard({
  label,
  value,
  footnote,
  tone = 'default',
  size = 'lg',
  className,
}: StatCardProps) {
  const dark = tone === 'highlight' || tone === 'night'
  const s = sizes[size]
  return (
    <article
      className={cn(
        'flex flex-col',
        s.card,
        surfaces[tone],
        size === 'sm' && !dark && 'border border-line-strong',
        className,
      )}
    >
      <p className={cn(s.label, labelTones[tone])}>{label}</p>
      <p className={cn(s.value, 'font-bold', dark ? 'text-fg-inverse' : 'text-fg-default')}>
        {value}
      </p>
      {footnote && (
        <div className={cn(s.foot, dark ? 'text-fg-inverse' : 'text-fg-default')}>{footnote}</div>
      )}
    </article>
  )
}
