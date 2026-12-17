import type { StatusTone } from '@/shared/components/molecules'
import type { AttendanceRecord } from '@/shared/types/attendance'

/** CSV columns every attendance export has; modules add their own (team, disconnects…). */
export const attendanceCsvRow = (record: AttendanceRecord) => ({
  member: record.name,
  scheduled_start: record.scheduledStart,
  first_join: record.firstJoin ?? '',
  counted_lateness_min: record.latenessMin,
  connected_min: record.connectedMin,
  status: record.status,
})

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
