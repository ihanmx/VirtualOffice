import { Check, ChevronDown } from 'lucide-react'
import { Select as RadixSelect } from 'radix-ui'
import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'
import { fieldBaseClass } from '../Input'

export interface SelectOption {
  value: string
  label: ReactNode
}

export interface SelectProps {
  id?: string
  options: SelectOption[]
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  'aria-invalid'?: boolean
  'aria-label'?: string
  className?: string
  /** Custom content inside the trigger (e.g. flag + dial code); defaults to the selected label. */
  triggerContent?: ReactNode
}

/** Radix Select styled as a field (keyboard, typeahead, RTL, a11y). */
export function Select({
  id,
  options,
  value,
  onValueChange,
  placeholder,
  disabled,
  className,
  triggerContent,
  ...aria
}: SelectProps) {
  return (
    <RadixSelect.Root value={value || undefined} onValueChange={onValueChange} disabled={disabled}>
      <RadixSelect.Trigger
        id={id}
        {...aria}
        className={cn(
          fieldBaseClass,
          'flex cursor-pointer items-center justify-between gap-2 text-start data-[placeholder]:text-fg-muted',
          className,
        )}
      >
        {triggerContent ?? <RadixSelect.Value placeholder={placeholder} />}
        <RadixSelect.Icon>
          <ChevronDown aria-hidden="true" className="size-4 text-fg-muted" />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-h-72 min-w-(--radix-select-trigger-width) overflow-hidden rounded-12 border border-line-subtle bg-surface shadow-lg"
        >
          <RadixSelect.Viewport className="p-1">
            {options.map((option) => (
              <RadixSelect.Item
                key={option.value}
                value={option.value}
                className="relative flex cursor-pointer items-center gap-2 rounded-8 py-2 ps-8 pe-3 text-body-3 text-fg-default outline-none select-none data-[highlighted]:bg-background-primary"
              >
                <RadixSelect.ItemIndicator className="absolute start-2">
                  <Check aria-hidden="true" className="size-4 text-fg-primary" />
                </RadixSelect.ItemIndicator>
                <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  )
}
