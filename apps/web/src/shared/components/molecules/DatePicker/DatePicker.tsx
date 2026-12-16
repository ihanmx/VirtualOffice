import { format } from 'date-fns'
import { arSA, enUS } from 'date-fns/locale'
import { CalendarDays } from 'lucide-react'
import { Popover } from 'radix-ui'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils/cn'
import { Button, fieldBaseClass, type ButtonProps } from '../../atoms'
import { Calendar } from '../Calendar'

export interface DatePickerProps {
  value?: Date
  onChange: (date: Date) => void
  /** Button text (button look) or placeholder (field look). */
  label: string
  /** `button` = action button ("Pick a date"); `field` = form input showing the date. */
  appearance?: 'button' | 'field'
  /** Earliest / latest selectable dates. */
  minDate?: Date
  maxDate?: Date
  id?: string
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
}

/** Calendar in a popover (Radix Popover + react-day-picker), as a button or a form field. */
export function DatePicker({
  value,
  onChange,
  label,
  appearance = 'button',
  minDate,
  maxDate,
  id,
  variant = 'outline',
  size = 'md',
}: DatePickerProps) {
  const { i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const locale = i18n.language === 'ar' ? arSA : enUS

  const disabled = [
    ...(minDate ? [{ before: minDate }] : []),
    ...(maxDate ? [{ after: maxDate }] : []),
  ]

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        {appearance === 'field' ? (
          <button
            id={id}
            type="button"
            className={cn(fieldBaseClass, 'flex cursor-pointer items-center gap-3 px-3 text-start')}
          >
            <CalendarDays aria-hidden="true" className="size-5 shrink-0 text-fg-default" />
            <span className={cn(!value && 'text-fg-muted')}>
              {value ? format(value, 'P', { locale }) : label}
            </span>
          </button>
        ) : (
          <Button id={id} variant={variant} size={size}>
            <CalendarDays aria-hidden="true" />
            {label}
          </Button>
        )}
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
            disabled={disabled}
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
