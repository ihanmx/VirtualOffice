import { Navigate, Outlet } from 'react-router'
import { authContent } from '../utils/auth.content'
import { useSession } from '../hooks/useSession'
import { homeForRole } from '../utils/roles'

/**
 * Sign in / register / reset password: already signed in → your dashboard.
 * If the session can't be checked (server down) the page still opens, so the user can try.
 */
export function RedirectIfAuthenticated() {
  const { status, role } = useSession()
  // A plain page while the session is checked: the app-shaped skeleton doesn't fit a sign-in form.
  if (status === 'loading')
    return (
      <main role="status" aria-busy="true" className="min-h-dvh bg-background">
        <span className="sr-only">{authContent.session.loading}</span>
      </main>
    )
  if (status === 'authenticated' && role) return <Navigate to={homeForRole(role)} replace />
  return <Outlet />
}
