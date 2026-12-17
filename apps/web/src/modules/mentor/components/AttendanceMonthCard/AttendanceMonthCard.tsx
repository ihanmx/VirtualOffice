import { format, parseISO } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { Calendar } from '@/shared/components/molecules'
import { useToday } from '@/shared/hooks/useToday'
import { attendanceLabelKey } from '@/shared/utils/attendance'
import { cn } from '@/shared/utils/cn'
import type { DayAttendance } from '../../types/mentor.types'

/**
 * Day tile per result: a tint of the status colour + status dot (the `after:` element).
 * Tints (not the `*-subtle` tokens) to match the design's saturation in light and dark mode.
 */
const DAY_STYLES: Record<DayAttendance, string> = {
  onTime: 'bg-fg-success/20 after:bg-fg-success',
  late: 'bg-fg-warning/20 after:bg-fg-warning',
  absent: 'bg-fg-error/20 after:bg-fg-error',
  partial: 'bg-fg-info/20 after:bg-fg-navy',
  excused: 'bg-surface-sunken/35 after:bg-fg-info',
}

/** No session, not yet, or outside the month. */
const BLANK_TILE = 'bg-surface-sunken/35'

/** Same dot colours, for the legend. */
const DOTS: Record<DayAttendance, string> = {
  onTime: 'bg-fg-success',
  late: 'bg-fg-warning',
  absent: 'bg-fg-error',
  partial: 'bg-fg-navy',
  excused: 'bg-fg-info',
}

/** Legend order from the design. */
const LEGEND: DayAttendance[] = ['excused', 'partial', 'absent', 'late', 'onTime']

export interface AttendanceMonthCardProps {
  /** "YYYY-MM". */
  month: string
  /** Final status per session day ("YYYY-MM-DD"). */
  days: Record<string, DayAttendance>
}

/** One month of the member's own attendance: a coloured tile per day + legend. */
export function AttendanceMonthCard({ month, days }: AttendanceMonthCardProps) {
  const { t, i18n } = useTranslation()
  const today = useToday()

  const statusOf = (date: Date): DayAttendance | undefined => days[format(date, 'yyyy-MM-dd')]

  // react-day-picker modifiers: { onTime: matcher, late: matcher, …, blank: days without a result }
  const modifiers = Object.fromEntries([
    ...LEGEND.map((status) => [status, (date: Date) => statusOf(date) === status]),
    ['blank', (date: Date) => !statusOf(date)],
  ])

  const dayLabel = (date: Date) => {
    const label = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'full' }).format(date)
    const status = statusOf(date)
    return status ? `${label}, ${t(attendanceLabelKey(status))}` : label
  }

  return (
    <section className="rounded-24 border border-line-strong bg-surface p-5">
      <Calendar
        month={parseISO(`${month}-01`)}
        today={today}
        weekStartsOn={6}
        hideNavigation
        disabled={{ after: today }}
        modifiers={modifiers}
        modifiersClassNames={{ ...DAY_STYLES, blank: BLANK_TILE }}
        labels={{ labelGridcell: dayLabel }}
        formatters={{
          formatWeekdayName: (date) =>
            new Intl.DateTimeFormat(i18n.language, { weekday: 'short' }).format(date),
        }}
        className="w-full"
        classNames={{
          months: 'w-full',
          month: 'w-full',
          month_caption: 'mb-3',
          caption_label: 'text-body-1 font-semibold text-fg-default',
          month_grid: 'w-full table-fixed border-separate border-spacing-1.5',
          weekday: 'pb-1 text-body-2 font-normal text-fg-slate',
          day: cn(
            'h-12 rounded-12 text-center align-middle text-body-2',
            "after:mx-auto after:mt-1 after:block after:size-1.5 after:rounded-full after:content-['']",
          ),
          today: 'ring-2 ring-line-focused ring-inset',
          disabled: 'text-fg-disabled',
          // Days of other months stay as empty tiles (react-day-picker would hide them).
          hidden: '',
        }}
      />
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-body-2 text-fg-slate">
        {LEGEND.map((status) => (
          <li key={status} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={cn('size-2 rounded-full', DOTS[status])} />
            {t(attendanceLabelKey(status))}
          </li>
        ))}
      </ul>
    </section>
  )
}
