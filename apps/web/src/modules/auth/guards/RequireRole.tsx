import { Navigate, Outlet } from 'react-router'
import { useSession } from '../hooks/useSession'
import type { Role } from '../types/auth.types'
import { homeForRole, homePath } from '../utils/roles'

/**
 * Pages for some roles only, in the active organization. Other roles go to their own dashboard.
 * Place inside RequireAuth. UX only: the server checks the role on every request (SRS §3).
 */
export function RequireRole({ allow }: { allow: readonly Role[] }) {
  const { user, role } = useSession()
  if (!role) {
    // A platform admin without an organization has no role here.
    const home = homePath(user, role)
    return home ? <Navigate to={home} replace /> : null
  }
  if (!allow.includes(role)) return <Navigate to={homeForRole(role)} replace />
  return <Outlet />
}
