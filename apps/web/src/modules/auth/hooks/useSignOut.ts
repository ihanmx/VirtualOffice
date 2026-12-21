import { useQueryClient } from '@tanstack/react-query'
import i18n from 'i18next'
import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { paths } from '@/app/router/paths'
import { organizationContext } from '@/services/api'
import { realtime } from '@/services/realtime'
import { authApi, authKeys } from '../api/auth.api'

/** Sign out: end the session on the server, drop every cached response, go to sign in. */
export function useSignOut() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useCallback(async () => {
    const notice = toast.loading(i18n.t('feedback.signingOut'))
    try {
      await authApi.signOut()
    } catch {
      // Signed out locally anyway (the session may already have expired).
    }
    realtime.disconnect()
    organizationContext.set(null)
    queryClient.clear()
    queryClient.setQueryData(authKeys.me, null)
    toast.dismiss(notice)
    void navigate(paths.auth.signIn, { replace: true })
  }, [navigate, queryClient])
}
