import { Check } from 'lucide-react'
import { Checkbox as RadixCheckbox } from 'radix-ui'
import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export interface CheckboxProps {
  id: string
  label: ReactNode
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  'aria-invalid'?: boolean
  className?: string
}

/** Radix Checkbox with label — source: Components board ("I agree to the Terms…"). */
export function Checkbox({
  id,
  label,
  checked,
  onCheckedChange,
  disabled,
  className,
  ...aria
}: CheckboxProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <RadixCheckbox.Root
        id={id}
        checked={checked}
        onCheckedChange={(state) => onCheckedChange(state === true)}
        disabled={disabled}
        {...aria}
        className={cn(
          'flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-4 border border-line-strong bg-surface transition-colors',
          'data-[state=checked]:border-action-primary data-[state=checked]:bg-action-primary',
          'focus-visible:shadow-glow-sm focus-visible:outline-none aria-invalid:border-error',
          'disabled:cursor-not-allowed disabled:border-line-disabled disabled:bg-surface-elevated',
        )}
      >
        <RadixCheckbox.Indicator>
          <Check aria-hidden="true" strokeWidth={3} className="size-3.5 text-white" />
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      <label htmlFor={id} className="cursor-pointer text-body-3 text-fg-muted">
        {label}
      </label>
    </span>
  )
}
