import type { AvatarTone } from '@/shared/components/atoms'
import type { SessionColor } from '@/shared/types/schedule'
import type { AttendanceStatus } from '@/shared/utils/attendance'

/** Where a session stands for the mentor: drives the badge and the row action. */
export type SessionState = 'done' | 'next' | 'today' | 'upcoming'

/** Who came (past) or is expected (future). */
export type SessionTurnout =
  | { kind: 'attended'; count: number; total: number }
  | { kind: 'joined'; count: number }
  | { kind: 'expected'; count: number }

/** One session the mentor hosts. Times are "HH:mm" in the organization time zone. */
export interface MentorSession {
  id: string
  title: string
  /** "YYYY-MM-DD". */
  date: string
  start: string
  end: string
  place: string
  color: SessionColor
  state: SessionState
  turnout: SessionTurnout
  /** Recording saved to Drive (past sessions). */
  hasRecording?: boolean
}

export interface NextSession {
  title: string
  start: string
  end: string
  place: string
  startsInMin: number
  expected: number
  graceMin: number
}

export interface MentorStats {
  presentNow: number
  students: number
  lateToday: number
  /** The mentor's own attendance this month, %. */
  myAttendance: number
  minimumAttendance: number
  weekRecordings: number
}

/** Why a student shows up in "Students needing follow-up". */
export type FollowUp =
  | { reason: 'late'; lateMin: number; times: number }
  | { reason: 'belowMinimum'; percent: number }
  | { reason: 'underReview'; date: string }

export type FollowUpStudent = FollowUp & { id: string; name: string; tone: AvatarTone }

/** A final result for one of the mentor's own session days. */
export type DayAttendance = Extract<
  AttendanceStatus,
  'onTime' | 'late' | 'absent' | 'partial' | 'excused'
>

export interface MyAttendanceStats {
  /** % of sessions joined on time. */
  punctuality: number
  /** Change vs last month, percentage points. */
  punctualityTrend: number
  attended: number
  scheduled: number
  avgLatenessMin: number
  connectedHours: number
}

/** One of the mentor's past sessions with its final status. */
export interface AttendedSession {
  id: string
  title: string
  /** "YYYY-MM-DD". */
  date: string
  /** "HH:mm". */
  start: string
  status: DayAttendance
  /** Counted lateness, for `late`. */
  latenessMin?: number
}
