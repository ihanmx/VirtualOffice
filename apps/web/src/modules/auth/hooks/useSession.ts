import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { authApi, sessionStore } from '../api/auth.api'

/** Current session state + sign-out. Other modules use this through `@/modules/auth`. */
export function useSession() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isAuthenticated = useSyncExternalStore(sessionStore.subscribe, sessionStore.isAuthenticated)

  const signOut = useCallback(async () => {
    try {
      await authApi.signOut()
    } catch {
      // Sign out locally even if the server call fails (e.g. token already expired).
    }
    sessionStore.clear()
    queryClient.clear()
    navigate(paths.auth.signIn, { replace: true })
  }, [navigate, queryClient])

  return { isAuthenticated, signOut }
}
