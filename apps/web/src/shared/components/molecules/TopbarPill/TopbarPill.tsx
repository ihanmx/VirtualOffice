import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

const tones = {
  primary: 'bg-background-primary text-fg-primary',
  warning: 'bg-warning-subtle text-fg-warning',
}

export interface TopbarPillProps {
  tone?: keyof typeof tones
  children: ReactNode
  className?: string
}

/** Rounded status in the top bar with a dot: "Your session · 6:00 PM", "Session starts in 12 min". */
export function TopbarPill({ tone = 'primary', children, className }: TopbarPillProps) {
  return (
    <span
      className={cn(
        'hidden items-center gap-2 rounded-full px-3 py-1.5 text-body-3 font-medium xl:inline-flex',
        tones[tone],
        className,
      )}
    >
      <span aria-hidden="true" className="size-2 rounded-full bg-current" />
      {children}
    </span>
  )
}
