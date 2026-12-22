import type { AvatarTone } from '@/shared/components/atoms'
import type { AttendanceStatus } from '@/shared/utils/attendance'

/** Roles that have attendance (labels: `roles.<role>`). */
export type MemberRole = 'mentor' | 'student'

/** One person's attendance for a day. `Team` lets a module narrow the team keys it uses. */
export interface AttendanceRecord<Team extends string = string> {
  id: string
  /** Attendance record id (backend); missing while there is none yet — then no correction. */
  attendanceId?: string
  /** Membership id of the person. */
  memberId?: string
  name: string
  tone?: AvatarTone
  role: MemberRole
  team: Team
  /** Display times in the organization timezone, e.g. "9:00 AM". */
  scheduledStart: string
  scheduledEnd: string
  firstJoin?: string
  latenessMin: number
  connectedMin: number
  scheduledMin: number
  disconnects: number
  status: AttendanceStatus
  /**
   * False while the session (plus its verification window) is still running: "Absent" then means
   * "not joined yet" (SRS §5.3). Missing = final.
   */
  final?: boolean
  /** Set when an admin changed the status (SRS §5.2 manual adjustment). */
  correction?: { reason: string; by: string }
}

/** A final result for one of your own session days. */
export type DayAttendance = Extract<
  AttendanceStatus,
  'onTime' | 'late' | 'absent' | 'partial' | 'excused'
>

/** One of your own past sessions with its final status. Times are "HH:mm" (org time zone). */
export interface AttendedSession {
  id: string
  /** Attendance record id (backend); missing when there is no record, so no details. */
  attendanceId?: string
  title: string
  /** "YYYY-MM-DD". */
  date: string
  status: DayAttendance
  /** Scheduled start, shown when there is no join detail. */
  start?: string
  firstJoin?: string
  /** Time connected (shown for `partial`). */
  connectedMin?: number
  /** Counted lateness, for `late`. */
  latenessMin?: number
  /** You asked an admin to review this status. */
  reviewRequested?: boolean
}
