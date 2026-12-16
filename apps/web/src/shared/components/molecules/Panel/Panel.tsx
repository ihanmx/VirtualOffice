import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export interface PanelProps {
  title?: ReactNode
  subtitle?: ReactNode
  /** Right side of the header (link, filter, button…). */
  action?: ReactNode
  children: ReactNode
  className?: string
}

/** White dashboard card with an optional header row. */
export function Panel({ title, subtitle, action, children, className }: PanelProps) {
  return (
    <section className={cn('rounded-24 border border-line-soft bg-surface p-4 sm:p-6', className)}>
      {(title || action) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-h6 font-bold text-fg-default">{title}</h2>}
            {subtitle && <p className="mt-1 text-body-3 text-fg-default">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  )
}
