import type { StatusTone } from '@/shared/components/molecules'
import type { MemberRole, StudentStanding, TeamFilter, TeamKey } from '../types/admin.types'

export const TEAMS: TeamKey[] = ['frontend', 'backend', 'uiux']
export const TEAM_FILTERS: TeamFilter[] = ['all', ...TEAMS]
export const ROLES: MemberRole[] = ['mentor', 'student']

export const STANDING_TONES: Record<StudentStanding, StatusTone> = {
  onTrack: 'success',
  watching: 'warning',
  belowMin: 'error',
  underReview: 'info',
}

/** Late count from which it is highlighted. */
export const LATE_WARNING_AT = 5
