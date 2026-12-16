import type { AvatarTone } from '@/shared/components/atoms'
import type { PresenceState } from '@/shared/types/presence'
import type { WeeklySession } from '@/shared/types/schedule'
import type { AttendanceStatus } from '@/shared/utils/attendance'

export type TeamFilter = 'all' | 'frontend' | 'backend' | 'uiux'
export type DayFilter = 'today' | 'yesterday'

export interface Person {
  name: string
  tone?: AvatarTone
}

export interface OverviewStats {
  present: number
  expected: number
  onTime: number
  onTimeTrend: number
  late: number
  lateTrend: number
  absent: number
  pending: number
}

export interface ContactRow extends Person {
  phone: string
}

export interface ReviewItem extends Person {
  status: AttendanceStatus
  detail: string
}

export interface LiveMember extends Person {
  place: string
  state: 'conversation' | 'available'
}

export interface TeamScore {
  team: string
  punctual: number
  /** Bar colour class. */
  color: string
}

export interface OnlineMember extends Person {
  place: string
}

export interface CallParticipant extends Person {
  /** Shown on the tile instead of the name (e.g. "You"). */
  isYou?: boolean
  /** Tile gradient class. */
  gradient: string
}

export type AccessLinkType = 'private' | 'guest' | 'invitation' | 'passwordless'

export type MemberRole = 'mentor' | 'student'
export type TeamKey = Exclude<TeamFilter, 'all'>

/** One person's attendance for a day (Today's attendance table). */
export interface AttendanceRecord extends Person {
  id: string
  role: MemberRole
  team: TeamKey
  /** Display times in the organization timezone, e.g. "9:00 AM". */
  scheduledStart: string
  scheduledEnd: string
  firstJoin?: string
  latenessMin: number
  connectedMin: number
  scheduledMin: number
  disconnects: number
  status: AttendanceStatus
}

export type ScheduleAudience = 'mentors' | 'students'

export interface ScheduleSession extends WeeklySession {
  audience: ScheduleAudience
}

export type ReportPeriod = 'daily' | 'weekly' | 'monthly'

/** One member's totals for the selected report period. */
export interface MemberReport extends Person {
  id: string
  role: MemberRole
  team: TeamKey
  sessionsAttended: number
  sessionsScheduled: number
  punctuality: number
  avgLatenessMin: number
  connectedHours: number
  scheduledHours: number
  leftEarly: number
}

export type Membership = 'active' | 'invited'
export type MemberFilter = 'all' | 'mentors' | 'students' | 'invited'

/** Workspace member (Members page). */
export interface Member extends Person {
  id: string
  /** Display format, e.g. "+20 10 1000 2000". */
  phone: string
  role: MemberRole
  team: TeamKey
  presence: PresenceState
  membership: Membership
}

export interface ReportData {
  /** Bars: scheduled vs verified connected hours per bucket. */
  hours: { label: string; scheduled: number; connected: number }[]
  /** Line: punctuality % per bucket. */
  punctuality: { label: string; value: number }[]
  members: MemberReport[]
}
