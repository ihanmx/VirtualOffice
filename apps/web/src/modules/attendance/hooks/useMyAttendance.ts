import { endOfMonth, format, min, startOfMonth, subMonths } from 'date-fns'
import { useMemo } from 'react'
import { useOrganizationDetails, useSession } from '@/modules/auth'
import { useToday } from '@/shared/hooks/useToday'
import type { AttendedSession, DayAttendance } from '@/shared/types/attendance'
import { toAppStatus } from '../schema/attendance.schema'
import type { AttendanceDto, AttendanceSummaryRow } from '../types/attendance.types'
import {
  useAttendanceRows,
  useAttendanceSummary,
  useCorrectionRequests,
} from './useAttendanceReports'

const RECENT_SESSIONS = 6

function monthRange(today: Date, monthsBack: number) {
  const start = startOfMonth(subMonths(today, monthsBack))
  return {
    month: format(start, 'yyyy-MM'),
    from: format(start, 'yyyy-MM-dd'),
    to: format(min([endOfMonth(start), today]), 'yyyy-MM-dd'),
  }
}

const percent = (rate: number | null | undefined) => Math.round((rate ?? 0) * 100)

function toDay(row: AttendanceDto): DayAttendance | null {
  const status = toAppStatus(row.status)
  return status === 'pending' || !row.finalized ? null : status
}

/** The signed-in member's own totals for a month (the summary has one row: themselves). */
function own(rows: AttendanceSummaryRow[] | undefined) {
  return rows?.[0]
}

/**
 * The signed-in member's own attendance for a month (0 = this month, 1 = last month): final status
 * per day, totals and recent sessions (with "review requested"). Times in the organization zone.
 */
export function useMyAttendance(monthsBack: 0 | 1 = 0) {
  const today = useToday()
  const { organization } = useSession()
  const range = useMemo(() => monthRange(today, monthsBack), [today, monthsBack])
  const previous = useMemo(() => monthRange(today, monthsBack + 1), [today, monthsBack])
  const filters = useMemo(() => ({ from: range.from, to: range.to }), [range])
  const previousFilters = useMemo(() => ({ from: previous.from, to: previous.to }), [previous])
  const rows = useAttendanceRows(filters)
  const summary = useAttendanceSummary(filters)
  const previousSummary = useAttendanceSummary(previousFilters)
  const requests = useCorrectionRequests('pending')
  const details = useOrganizationDetails()
  const timeZone = organization?.timezone ?? 'UTC'

  const result = useMemo(() => {
    const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone })
    const requested = new Set((requests.data ?? []).map((r) => r.attendance.id))
    const finals = (rows.data ?? []).filter((row) => toDay(row) !== null)

    const days: Record<string, DayAttendance> = {}
    for (const row of finals) days[row.local_date] = toDay(row)!

    const sessions: AttendedSession[] = [...finals]
      .sort((a, b) => b.starts_at.localeCompare(a.starts_at))
      .slice(0, RECENT_SESSIONS)
      .map((row) => ({
        id: row.attendance_session_id ?? row.scheduled_session_id,
        attendanceId: row.attendance_session_id ?? undefined,
        title: row.schedule_name ?? '',
        date: row.local_date,
        status: toDay(row)!,
        start: clock.format(new Date(row.starts_at)),
        firstJoin: row.first_join_at ? clock.format(new Date(row.first_join_at)) : undefined,
        connectedMin: Math.round(row.connected_seconds / 60),
        latenessMin: Math.round(row.counted_late_seconds / 60),
        reviewRequested: !!row.attendance_session_id && requested.has(row.attendance_session_id),
      }))

    const now = own(summary.data)
    const before = own(previousSummary.data)
    const count = (status: DayAttendance) => finals.filter((row) => toDay(row) === status).length
    return {
      month: range.month,
      days,
      sessions,
      stats: {
        rate: percent(now?.attendance_rate),
        minimum: details.data?.min_attendance_percent ?? 80,
        onTime: count('onTime'),
        late: count('late'),
        absent: count('absent'),
        excused: count('excused'),
        punctuality: percent(now?.punctuality_rate),
        punctualityTrend: percent(now?.punctuality_rate) - percent(before?.punctuality_rate),
        attended: now?.attended ?? 0,
        scheduled: now?.expected ?? 0,
        avgLatenessMin: Math.round((now?.avg_counted_late_seconds ?? 0) / 60),
        connectedHours: Math.round((now?.connected_seconds ?? 0) / 3600),
        scheduledHours: Math.round((now?.scheduled_seconds ?? 0) / 3600),
      },
    }
  }, [rows.data, summary.data, previousSummary.data, requests.data, details.data, range, timeZone])
  return { ...result, loading: rows.isLoading }
}
