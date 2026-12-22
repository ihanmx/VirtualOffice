import i18n from 'i18next'
import { useCallback } from 'react'
import { toast } from 'sonner'
import { authApi } from '../api/auth.api'
import { useLeaveSession } from './useLeaveSession'

/** Sign out: end the session on the server, drop every cached response, go to sign in. */
export function useSignOut() {
  const leave = useLeaveSession()

  return useCallback(async () => {
    const notice = toast.loading(i18n.t('feedback.signingOut'))
    try {
      await authApi.signOut()
    } catch {
      // Signed out locally anyway (the session may already have expired).
    }
    toast.dismiss(notice)
    leave()
  }, [leave])
}
