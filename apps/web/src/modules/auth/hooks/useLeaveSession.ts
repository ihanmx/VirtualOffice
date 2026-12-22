import { useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { organizationContext } from '@/services/api'
import { realtime } from '@/services/realtime'
import { authKeys } from '../api/auth.api'

/** After the session ended (signed out, account deleted): drop everything cached, go to sign in. */
export function useLeaveSession() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useCallback(() => {
    realtime.disconnect()
    organizationContext.set(null)
    queryClient.clear()
    queryClient.setQueryData(authKeys.me, null)
    void navigate(paths.auth.signIn, { replace: true })
  }, [navigate, queryClient])
}
