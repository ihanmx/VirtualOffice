import type { StatusTone } from '@/shared/components/molecules'
import type { MemberRole, OrgMemberRole, StudentStanding } from '../types/admin.types'

export const ROLES: MemberRole[] = ['mentor', 'student']
/** Roles an admin can give (Members page). */
export const ORG_ROLES: OrgMemberRole[] = ['admin', 'mentor', 'student']

/** i18n key of a role label (`admin` is labelled like the app's `org_admin`). */
export const roleLabelKey = (role: OrgMemberRole) =>
  role === 'admin' ? 'roles.org_admin' : `roles.${role}`

export const STANDING_TONES: Record<StudentStanding, StatusTone> = {
  onTrack: 'success',
  watching: 'warning',
  belowMin: 'error',
  underReview: 'info',
}

/** Late count from which it is highlighted. */
export const LATE_WARNING_AT = 5

/** Time zones offered for schedules (IANA). */
export const TIMEZONES = [
  'Africa/Cairo',
  'Asia/Riyadh',
  'Asia/Dubai',
  'Asia/Kuwait',
  'Asia/Qatar',
  'Asia/Bahrain',
  'Asia/Muscat',
  'Asia/Amman',
  'Europe/London',
  'UTC',
]
