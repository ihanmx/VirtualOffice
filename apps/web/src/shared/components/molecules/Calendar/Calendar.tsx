import type { ComponentProps } from 'react'
import { DayPicker } from 'react-day-picker'
import { arSA, enUS } from 'react-day-picker/locale'
import 'react-day-picker/style.css'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils/cn'
import './calendar.css'

export type CalendarProps = ComponentProps<typeof DayPicker>

/** react-day-picker with our tokens, locale and text direction from i18n. */
export function Calendar({ className, ...props }: CalendarProps) {
  const { i18n } = useTranslation()
  const arabic = i18n.language === 'ar'

  return (
    <DayPicker
      locale={arabic ? arSA : enUS}
      dir={arabic ? 'rtl' : 'ltr'}
      className={cn('vo-calendar', className)}
      {...props}
    />
  )
}
