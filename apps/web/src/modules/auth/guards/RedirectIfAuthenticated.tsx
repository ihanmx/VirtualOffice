import { Navigate, Outlet } from 'react-router'
import { SessionStatusScreen } from '../components/SessionStatusScreen'
import { useSession } from '../hooks/useSession'
import { homeForRole } from '../utils/roles'

/**
 * Sign in / register / reset password: already signed in → your dashboard.
 * If the session can't be checked (server down) the page still opens, so the user can try.
 */
export function RedirectIfAuthenticated() {
  const { status, role } = useSession()
  if (status === 'loading') return <SessionStatusScreen status="loading" />
  if (status === 'authenticated' && role) return <Navigate to={homeForRole(role)} replace />
  return <Outlet />
}
