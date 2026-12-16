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

export function ProgressBar({
  value,
  fillClassName = 'bg-brand-gradient',
  trackClassName = 'bg-line-subtle',
  label,
  className,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn('h-1.5 overflow-hidden rounded-full', trackClassName, className)}
    >
      <div className={cn('h-full rounded-full', fillClassName)} style={{ width: `${clamped}%` }} />
    </div>
  )
}
