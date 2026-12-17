import type { AvatarTone } from '@/shared/components/atoms'
import type { AttendanceStatus } from '@/shared/utils/attendance'

/** Roles that have attendance (labels: `roles.<role>`). */
export type MemberRole = 'mentor' | 'student'

/** One person's attendance for a day. `Team` lets a module narrow the team keys it uses. */
export interface AttendanceRecord<Team extends string = string> {
  id: string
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
}
