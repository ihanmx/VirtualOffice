import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export interface TimelineItem {
  id: string
  content: ReactNode
}

export interface TimelineProps {
  items: TimelineItem[]
  label: string
  className?: string
}

/** Vertical timeline: ring marker per item on a continuous line (newest first). */
export function Timeline({ items, label, className }: TimelineProps) {
  return (
    <ol aria-label={label} className={cn('relative flex flex-col gap-6', className)}>
      <span
        aria-hidden="true"
        className="absolute start-1.25 top-2 -bottom-5 w-px bg-brand-to/60"
      />
      {items.map((item) => (
        <li key={item.id} className="relative ps-7">
          <span
            aria-hidden="true"
            className="absolute start-0 top-1 size-2.75 rounded-full border-2 border-brand-to bg-surface"
          />
          {item.content}
        </li>
      ))}
    </ol>
  )
}
