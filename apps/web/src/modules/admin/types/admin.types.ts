import type { AvatarTone } from '@/shared/components/atoms'
import type { HeatmapDay } from '@/shared/components/molecules'
import type {
  AttendanceRecord as SharedAttendanceRecord,
  MemberRole,
} from '@/shared/types/attendance'
import type { PresenceState } from '@/shared/types/presence'
import type { WeeklySession } from '@/shared/types/schedule'
import type { AttendanceStatus } from '@/shared/utils/attendance'

/** `'all'` or a team name (teams are created by admins in the backend). */
export type TeamFilter = string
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

export type AccessLinkType = 'private' | 'guest' | 'invitation' | 'passwordless'

export type { MemberRole } from '@/shared/types/attendance'
/** Team name; empty = no team. */
export type TeamKey = string

/** One person's attendance for a day (Today's attendance table). */
export type AttendanceRecord = SharedAttendanceRecord<TeamKey>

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

export type Membership = 'active' | 'invited' | 'suspended' | 'deactivated'
/** Role inside the organization, as the backend names it. */
export type OrgMemberRole = 'admin' | MemberRole

/** Someone who can be in a team (`id` = membership id). */
export interface TeamMember extends ContactRow {
  id: string
  role: OrgMemberRole
  teams: { id: string; name: string }[]
}

export interface Team {
  id: string
  name: string
  members: TeamMember[]
}
export type MemberFilter = 'all' | 'mentors' | 'students' | 'invited'

/** Workspace member (Members page). */
export interface Member extends Person {
  id: string
  /** Display format, e.g. "+20 10 1000 2000". */
  phone: string
  role: OrgMemberRole
  team: TeamKey
  presence: PresenceState
  membership: Membership
}

export type StudentStanding = 'onTrack' | 'watching' | 'belowMin' | 'underReview'

/** Student with attendance summary (Students page). */
export interface Student extends Person {
  id: string
  phone: string
  team: TeamKey
  mentor: string
  /** Attendance % over the current period. */
  attendance: number
  late: number
  connectedHours: number
  standing: StudentStanding
  /** ISO date. */
  joinedAt: string
  /** ISO date-time. */
  lastSeenAt: string
  /** Last 4 weeks, 5 session days per week, oldest first. */
  recent: HeatmapDay[]
}

export interface StudentStats {
  newThisMonth: number
  minimumAttendance: number
  lateThisWeek: number
  /** Change vs last week (negative = fewer late arrivals). */
  lateTrend: number
}

/** Who may enter a room (badge on the room card). */
export type RoomAccess = 'public' | 'members' | 'private' | 'guests'

export interface RoomRules {
  private: boolean
  allowGuests: boolean
  microphone: boolean
  camera: boolean
  screenShare: boolean
  recording: boolean
}

export interface Room {
  id: string
  name: string
  access: RoomAccess
  rules: RoomRules
  /** People in the room right now. */
  inside: Person[]
}

export type AccessLinkStatus = 'active' | 'used' | 'expired' | 'revoked'

/** Scoped access link (SRS §4.4): guests never inherit member identity. */
export interface AccessLink {
  id: string
  /** Shown shortened, e.g. "cirvo.app/g/open-day". */
  url: string
  type: AccessLinkType
  destination: string
  /** ISO date; absent = never expires (unless `expiresInMin`). */
  expiresAt?: string
  /** Passwordless links expire minutes after issue. */
  expiresInMin?: number
  uses: number
  /** Participant cap; absent = no cap. */
  cap?: number
  status: AccessLinkStatus
  /** Being created: shown faded with "Creating…" until the server answers. */
  pending?: boolean
  /** Being revoked: faded with "Revoking…". */
  revoking?: boolean
  /** Being replaced by a new link: faded with "Creating new link…". */
  replacing?: boolean
  /** A private or guest link that "Get new link" can replace (same settings, new address). */
  replaceable?: boolean
  /** The full address, only for links created in this browser session (shown once by the server). */
  address?: string
}

/** Backend action, e.g. "schedule.deleted" (texts: admin.audit.actions, else a generic one). */
export type AuditAction = string

/** One append-only audit entry: who changed what, when, and why. */
export interface AuditEntry {
  id: string
  action: AuditAction
  /** Values for the action's sentence (actor, target, room…). */
  params: Record<string, string>
  at: Date
  reason?: string
  /** Before → after. `labelPrefix` translates both as `${labelPrefix}.${value}`. */
  change?: { from: string; to: string; labelPrefix?: string }
}

export type UsageKey = 'seats' | 'spaces' | 'storage' | 'guestMinutes'

export interface UsageMeter {
  key: UsageKey
  used: number
  /** null = unlimited. */
  limit: number | null
  /** Unit shown after both numbers, e.g. "GB". */
  unit?: string
}

export interface CurrentPlan {
  name: string
  trial: boolean
  trialDaysLeft: number
  pricePerSeat: number
  currency: string
}

export type InvoiceStatus = 'trial' | 'paid' | 'due' | 'failed'

export interface Invoice {
  id: string
  /** ISO month, e.g. "2026-11". */
  month: string
  fromPlan: string
  toPlan: string
  amount: number
  currency: string
  status: InvoiceStatus
}

export interface ReportData {
  /** Bars: scheduled vs verified connected hours per bucket. */
  hours: { label: string; scheduled: number; connected: number }[]
  /** Line: punctuality % per bucket. */
  punctuality: { label: string; value: number }[]
  members: MemberReport[]
}
