import type { MemberRole, TeamFilter, TeamKey } from '../types/admin.types'

export const TEAMS: TeamKey[] = ['frontend', 'backend', 'uiux']
export const TEAM_FILTERS: TeamFilter[] = ['all', ...TEAMS]
export const ROLES: MemberRole[] = ['mentor', 'student']
