import type { AvatarTone } from '@/shared/components/atoms'
import type { DayAttendance } from '@/shared/types/attendance'

export interface StudentNextSession {
  title: string
  /** "HH:mm", organization time zone. */
  start: string
  end: string
  place: string
  roomId?: string
  mentor: string
  startsInMin: number
  graceMin: number
}

export interface StudentHomeStats {
  attendanceRate: number
  minimum: number
  timesLateThisMonth: number
  connectedHours: number
  scheduledHours: number
  sessionsLeftThisWeek: number
}

/** The latest note from the cohort's mentor. */
export interface MentorNote {
  author: string
  tone: AvatarTone
  postedHoursAgo: number
  body: string
}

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
