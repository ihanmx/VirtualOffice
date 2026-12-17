import type { AvatarTone } from '@/shared/components/atoms'
import type { HeatmapDay } from '@/shared/components/molecules'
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

/** Upload of a finished recording to the organization's Drive (SRS §8). */
export type UploadState = 'uploaded' | 'uploading' | 'retrying' | 'failed' | 'queued'

export interface RecordingUpload {
  state: UploadState
  /** 0–100 while uploading / retrying. */
  progress?: number
  attempt?: number
  maxAttempts?: number
  retryInSec?: number
  /** i18n key of the failure reason. */
  errorKey?: string
}

export interface Recording {
  id: string
  title: string
  /** ISO date of the session. */
  date: string
  host: string
  durationMin: number
  sizeBytes: number
  upload: RecordingUpload
  driveUrl?: string
}

export interface DriveConnection {
  connected: boolean
  account: string
  folder: string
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
}

export interface AccessLinkStats {
  guestsThisMonth: number
  revoked: number
}

export type AuditAction =
  | 'attendanceEdited'
  | 'recordingStarted'
  | 'scheduleChanged'
  | 'driveReconnected'
  | 'promoted'
  | 'linkExpired'
  | 'sessionsRevoked'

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
  limit: number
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
