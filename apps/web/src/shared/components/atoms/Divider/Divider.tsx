import { cn } from '@/shared/utils/cn'

export interface DividerProps {
  /** Optional centred text, e.g. "or". */
  label?: string
  className?: string
}

export function Divider({ label, className }: DividerProps) {
  if (!label) return <hr className={cn('border-line-subtle', className)} />

  return (
    <div className={cn('flex items-center gap-3', className)} role="separator" aria-label={label}>
      <span className="h-px flex-1 bg-line-subtle" />
      <span className="font-brand text-body-4 text-fg-muted">{label}</span>
      <span className="h-px flex-1 bg-line-subtle" />
    </div>
  )
}
