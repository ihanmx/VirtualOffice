import { Navigate, Outlet } from 'react-router'
import { AuthLayoutSkeleton } from '../components/AuthLayout'
import { useSession } from '../hooks/useSession'
import { homeForRole } from '../utils/roles'

/**
 * Sign in / register / reset password: already signed in → your dashboard.
 * If the session can't be checked (server down) the page still opens, so the user can try.
 */
export function RedirectIfAuthenticated() {
  const { status, role } = useSession()
  // The sign-in shape (not the app's) while the session is checked.
  if (status === 'loading') return <AuthLayoutSkeleton />
  if (status === 'authenticated' && role) return <Navigate to={homeForRole(role)} replace />
  return <Outlet />
}
