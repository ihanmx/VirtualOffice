import type { AvatarTone } from '@/shared/components/atoms'
import type { DaySession } from '@/shared/types/schedule'

/** Who came (past) or is expected (future). */
export type SessionTurnout =
  | { kind: 'attended'; count: number; total: number }
  | { kind: 'joined'; count: number }
  | { kind: 'expected'; count: number }

/** One session the mentor hosts; its state also drives the row action. */
export interface MentorSession extends DaySession {
  /** "YYYY-MM-DD". */
  date: string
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
