import type { DayAttendance } from '@/shared/types/attendance'

/** Week shown on My schedules. */
export type ScheduleWeek = 'thisWeek' | 'nextWeek'

/** Month shown on My attendance. */
export type AttendanceMonth = 'thisMonth' | 'lastMonth'

export interface StudentAttendanceStats {
  /** Attendance %, against the organization minimum. */
  rate: number
  minimum: number
  onTime: number
  late: number
  absent: number
  excused: number
}

/** One month of the student's own attendance. */
export interface MonthAttendance {
  /** "YYYY-MM". */
  month: string
  /** Final status per session day ("YYYY-MM-DD"). */
  days: Record<string, DayAttendance>
  stats: StudentAttendanceStats
}
