import type { StatusTone } from '@/shared/components/molecules'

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
