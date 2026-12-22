import { Navigate, Outlet } from 'react-router'
import { paths } from '@/app/router/paths'
import { homePath, useSession } from '@/modules/auth'

/**
 * Pages for platform admins only; anyone else goes to their own dashboard. Place inside
 * RequireAuth. UX only: the server checks the flag on every request (SRS §3).
 */
export function RequirePlatformAdmin() {
  const { user, role } = useSession()
  if (!user?.isPlatformAdmin) return <Navigate to={homePath(user, role) ?? paths.home} replace />
  return <Outlet />
}
