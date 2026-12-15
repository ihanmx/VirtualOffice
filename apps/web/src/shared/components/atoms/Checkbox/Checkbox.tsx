import { Check } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  label: ReactNode
}

/** Checkbox with label — source: Components board ("I agree to the Terms and Privacy policy"). */
export function Checkbox({ className, label, id, ...props }: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={cn('inline-flex cursor-pointer items-center gap-2.5', className)}
    >
      <span className="relative inline-flex size-5 shrink-0">
        <input
          id={id}
          type="checkbox"
          className={cn(
            'peer size-5 cursor-pointer appearance-none rounded-4 border border-line-strong bg-surface transition-colors',
            'checked:border-action-primary checked:bg-action-primary',
            'focus-visible:shadow-glow-sm focus-visible:outline-none',
            'aria-invalid:border-error',
            'disabled:cursor-not-allowed disabled:border-line-disabled disabled:bg-surface-elevated',
          )}
          {...props}
        />
        <Check
          aria-hidden="true"
          strokeWidth={3}
          className="pointer-events-none absolute inset-0 m-auto size-3.5 text-white opacity-0 peer-checked:opacity-100"
        />
      </span>
      <span className="text-body-3 text-fg-muted">{label}</span>
    </label>
  )
}
