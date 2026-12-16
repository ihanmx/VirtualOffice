import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export type StatusTone = 'success' | 'warning' | 'info' | 'error'

const tones: Record<StatusTone, string> = {
  success: 'bg-success-subtle text-fg-success',
  warning: 'bg-warning-subtle text-fg-warning',
  info: 'bg-info-subtle text-info',
  error: 'bg-error-subtle text-fg-error',
}

export interface StatusBadgeProps {
  tone: StatusTone
  children: ReactNode
  className?: string
}

/** Small pill with a coloured dot — "Late", "Active", "Uploaded"… */
export function StatusBadge({ tone, children, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-body-4 whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  )
}
