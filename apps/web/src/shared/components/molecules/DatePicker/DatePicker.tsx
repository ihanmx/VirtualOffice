import { CalendarDays } from 'lucide-react'
import { Popover } from 'radix-ui'
import { useState } from 'react'
import { Button, type ButtonProps } from '../../atoms'
import { Calendar } from '../Calendar'

export interface DatePickerProps {
  value?: Date
  onChange: (date: Date) => void
  /** Button text. */
  label: string
  /** Latest selectable date (e.g. today for attendance history). */
  maxDate?: Date
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
}

/** Button that opens a calendar popover (Radix Popover + react-day-picker). */
export function DatePicker({
  value,
  onChange,
  label,
  maxDate,
  variant = 'outline',
  size = 'md',
}: DatePickerProps) {
  const [open, setOpen] = useState(false)

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button variant={variant} size={size}>
          <CalendarDays aria-hidden="true" />
          {label}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 rounded-16 border border-line-subtle bg-surface p-3 shadow-lg"
        >
          <Calendar
            mode="single"
            selected={value}
            defaultMonth={value}
            disabled={maxDate ? { after: maxDate } : undefined}
            onSelect={(date) => {
              if (!date) return
              onChange(date)
              setOpen(false)
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
