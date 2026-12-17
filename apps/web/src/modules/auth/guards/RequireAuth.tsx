import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { paths } from '@/app/router/paths'
import { organizationContext, UNAUTHORIZED_EVENT } from '@/services/api'
import { authKeys } from '../api/auth.api'
import { SessionStatusScreen } from '../components/SessionStatusScreen'
import { useSession } from '../hooks/useSession'

/**
 * Pages behind sign-in. Without a session → sign in (and back here afterwards).
 * UX only: the server rejects every unauthenticated request anyway (SRS §3).
 */
export function RequireAuth() {
  const location = useLocation()
  const queryClient = useQueryClient()
  const { status, organization, retry } = useSession()

  // Any 401/419 later (session expired, revoked from another device) signs the user out here.
  useEffect(() => {
    const signOut = () => queryClient.setQueryData(authKeys.me, null)
    window.addEventListener(UNAUTHORIZED_EVENT, signOut)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, signOut)
  }, [queryClient])

  // Keep the request header on an organization the user really belongs to.
  useEffect(() => {
    if (organization) organizationContext.set(organization.id)
  }, [organization])

  if (status === 'loading') return <SessionStatusScreen status="loading" />
  if (status === 'error') return <SessionStatusScreen status="error" onRetry={() => void retry()} />
  if (status === 'guest') {
    return (
      <Navigate
        to={paths.auth.signIn}
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }
  return <Outlet />
}
