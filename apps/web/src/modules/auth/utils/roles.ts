import { paths } from '@/app/router/paths'
import type { Membership, Role, SessionUser } from '../types/auth.types'

/** Which roles may open each dashboard (UX only — the server enforces permissions, SRS §3). */
export const DASHBOARD_ROLES = {
  admin: ['org_admin', 'super_admin'],
  mentor: ['mentor'],
  student: ['student'],
} as const satisfies Record<string, readonly Role[]>

/**
 * Landing page for a role. Guests have no dashboard yet (they join through access links,
 * SRS §4.3), so they go to the public site.
 */
export function homeForRole(role: Role): string {
  switch (role) {
    case 'org_admin':
    case 'super_admin':
      return paths.admin.overview
    case 'mentor':
      return paths.mentor.home
    case 'student':
      return paths.student.home
    case 'guest':
      return paths.home
  }
}

/** Where a signed-in user lands: platform admins on their own pages, others by role. */
export function homePath(user: SessionUser | null, role: Role | null): string | null {
  if (user?.isPlatformAdmin) return paths.platform.organizations
  return role && homeForRole(role)
}

/** The membership for `organizationId`, or the first one when it is missing or not theirs. */
export function pickMembership(
  memberships: readonly Membership[],
  organizationId: string | null,
): Membership | null {
  return (
    memberships.find((membership) => membership.organization.id === organizationId) ??
    memberships[0] ??
    null
  )
}
