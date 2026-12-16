import { useTranslation } from 'react-i18next'
import { attendanceLabelKey, type AttendanceStatus } from '@/shared/utils/attendance'
import { cn } from '@/shared/utils/cn'

/** One session day: an attendance result, or `none` (no session / not yet). */
export type HeatmapDay = Extract<AttendanceStatus, 'onTime' | 'late' | 'absent'> | 'none'

const fills: Record<HeatmapDay, string> = {
  onTime: 'bg-fg-success',
  late: 'bg-fg-warning',
  absent: 'bg-fg-error',
  none: 'bg-background',
}

const LEGEND: Exclude<HeatmapDay, 'none'>[] = ['onTime', 'late', 'absent']

export interface AttendanceHeatmapProps {
  /** Oldest first, row by row (`columns` days per row). */
  days: HeatmapDay[]
  columns?: number
  className?: string
}

/** Attendance per session day as a colour grid + legend ("Last 4 weeks"). */
export function AttendanceHeatmap({ days, columns = 5, className }: AttendanceHeatmapProps) {
  const { t } = useTranslation()
  const label = (day: HeatmapDay) =>
    day === 'none' ? t('attendance.noSession') : t(attendanceLabelKey(day))

  return (
    <div className={className}>
      <ol
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {days.map((day, index) => (
          <li
            // Position is the identity of a day in this fixed grid.
            key={index}
            title={label(day)}
            className={cn('h-5 rounded-4', fills[day])}
          >
            <span className="sr-only">{label(day)}</span>
          </li>
        ))}
      </ol>
      <ul className="mt-4 flex flex-wrap gap-4 text-body-3 text-fg-slate">
        {LEGEND.map((day) => (
          <li key={day} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={cn('size-2 rounded-full', fills[day])} />
            {t(attendanceLabelKey(day))}
          </li>
        ))}
      </ul>
    </div>
  )
}
