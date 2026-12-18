import type { TFunction } from 'i18next'
import type { StatusTone } from '@/shared/components/molecules'
import type { AttendanceRecord, DayAttendance } from '@/shared/types/attendance'
import { formatMinutes } from './duration'
import type { ExportColumn, ExportDocument } from './export'

/**
 * Export columns every attendance table has; modules add their own (team, disconnects…).
 * CSV keeps raw values (minutes, status codes); the PDF shows them translated.
 */
export function attendanceExportColumns(
  t: TFunction,
  memberLabel: string = t('attendance.columns.member'),
): ExportColumn<AttendanceRecord>[] {
  return [
    { key: 'member', label: memberLabel, value: (r) => r.name },
    {
      key: 'scheduled_start',
      label: t('attendance.columns.scheduled'),
      value: (r) => r.scheduledStart,
    },
    {
      key: 'first_join',
      label: t('attendance.columns.firstJoin'),
      value: (r) => r.firstJoin ?? '—',
      csv: (r) => r.firstJoin ?? '',
    },
    {
      key: 'counted_lateness_min',
      label: t('attendance.columns.lateness'),
      value: (r) => t('common.minutes', { count: r.latenessMin }),
      csv: (r) => r.latenessMin,
    },
    {
      key: 'connected_min',
      label: t('attendance.columns.connected'),
      value: (r) => formatMinutes(r.connectedMin),
      csv: (r) => r.connectedMin,
    },
    {
      key: 'status',
      label: t('attendance.columns.status'),
      value: (r) =>
        r.final === false && r.status === 'absent'
          ? t('attendance.notJoinedYet')
          : t(attendanceLabelKey(r.status)),
      csv: (r) => r.status,
    },
    {
      key: 'final',
      label: '',
      value: (r) => (r.final === false ? 'no' : 'yes'),
      only: 'csv',
    },
  ]
}

/** One day of your own attendance, as exported from My attendance: ["2026-12-01", "onTime"]. */
export type DayAttendanceRow = [date: string, status: DayAttendance]

/** Export columns for a month of your own attendance (date + final status). */
export function dayAttendanceExportColumns(
  t: TFunction,
  locale: string,
): ExportColumn<DayAttendanceRow>[] {
  const day = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' })
  return [
    {
      key: 'date',
      label: t('export.date'),
      value: ([date]) => day.format(new Date(`${date}T00:00:00`)),
      csv: ([date]) => date,
    },
    {
      key: 'status',
      label: t('attendance.columns.status'),
      value: ([, status]) => t(attendanceLabelKey(status)),
      csv: ([, status]) => status,
    },
  ]
}

/** Days with a result, oldest first. */
export const dayAttendanceRows = (days: Record<string, DayAttendance>): DayAttendanceRow[] =>
  (Object.entries(days) as DayAttendanceRow[]).sort(([a], [b]) => a.localeCompare(b))

/**
 * Attendance statuses (SRS §5): one definition for every dashboard.
 * Labels live in the locale files under `attendance.status.<key>`.
 */
export const ATTENDANCE_STATUSES = [
  'onTime',
  'late',
  'absent',
  'partial',
  'excused',
  'pending',
] as const

export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number]

/** Badge colour per status (matches the dashboard designs). */
export const ATTENDANCE_TONES: Record<AttendanceStatus, StatusTone> = {
  onTime: 'success',
  late: 'warning',
  absent: 'error',
  partial: 'info',
  excused: 'info',
  pending: 'warning',
}

export const attendanceLabelKey = (status: AttendanceStatus) => `attendance.status.${status}`

/** Attendance % colour against the organization minimum: below → error, within 5 pts → warning. */
export type ScoreTone = 'success' | 'warning' | 'error'

export const scoreTone = (percent: number, minimum: number): ScoreTone =>
  percent < minimum ? 'error' : percent < minimum + 5 ? 'warning' : 'success'

export const SCORE_FILL: Record<ScoreTone, string> = {
  success: 'bg-fg-success',
  warning: 'bg-fg-warning',
  error: 'bg-fg-error',
}

export const SCORE_TEXT: Record<ScoreTone, string> = {
  success: 'text-fg-success',
  warning: 'text-fg-warning',
  error: 'text-fg-error',
}

/** "Your attendance, December 2026" as an export (date + status per session day). */
export function monthAttendanceDocument({
  t,
  locale,
  title,
  month,
  days,
  organization,
}: {
  t: TFunction
  locale: string
  title: string
  /** "YYYY-MM". */
  month: string
  days: Record<string, DayAttendance>
  organization?: { name: string; timezone: string } | null
}): ExportDocument<DayAttendanceRow> {
  return {
    title,
    subtitle: new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
      new Date(`${month}-01T00:00:00`),
    ),
    filename: `my-attendance-${month}`,
    organization: organization?.name,
    timezone: organization?.timezone,
    rows: dayAttendanceRows(days),
    columns: dayAttendanceExportColumns(t, locale),
  }
}
