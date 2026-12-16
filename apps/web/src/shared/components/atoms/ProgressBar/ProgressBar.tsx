import { Progress } from 'radix-ui'
import { cn } from '@/shared/utils/cn'

export interface ProgressBarProps {
  /** 0–100. */
  value: number
  /** Fill colour class, e.g. `bg-brand-to`. */
  fillClassName?: string
  /** Track colour class. */
  trackClassName?: string
  label?: string
  className?: string
}

/** Radix Progress styled with design tokens. */
export function ProgressBar({
  value,
  fillClassName = 'bg-brand-gradient',
  trackClassName = 'bg-line-subtle',
  label,
  className,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <Progress.Root
      value={clamped}
      aria-label={label}
      className={cn('relative h-1.5 overflow-hidden rounded-full', trackClassName, className)}
    >
      <Progress.Indicator
        className={cn('h-full rounded-full transition-[width]', fillClassName)}
        style={{ width: `${clamped}%` }}
      />
    </Progress.Root>
  )
}
