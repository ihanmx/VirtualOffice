import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router'
import { organizationContext } from '@/services/api'
import { DEFAULT_PHONE_COUNTRY } from '@/shared/utils/phone'
import { authApi, authKeys } from '../api/auth.api'
import { signInSchema } from '../schema/auth.schema'
import type { AuthBanner, SessionUser, SignInForm } from '../types/auth.types'
import { authContent } from '../utils/auth.content'
import { signInBanner } from '../utils/auth.errors'
import { toSignInRequest } from '../utils/auth.mappers'
import { homePath, pickMembership } from '../utils/roles'

/** Sign-in screen logic (SRS §4.1): sign in, load the session, open the right dashboard. */
export function useSignIn() {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const [banner, setBanner] = useState<AuthBanner | null>(null)

  const form = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: { country: DEFAULT_PHONE_COUNTRY, phone: '', password: '' },
  })

  /** Two-step verification: after the password, the SMS code. */
  const [needsCode, setNeedsCode] = useState(false)
  // staleTime 0: always ask the server for the new session, never a cached "signed out".
  const loadSession = () =>
    queryClient.query({ queryKey: authKeys.me, queryFn: authApi.me, staleTime: 0 })

  const openDashboard = (user: SessionUser | null) => {
    const membership = user ? pickMembership(user.memberships, organizationContext.get()) : null
    const home = homePath(user, membership?.role ?? null)
    if (!home) {
      setBanner({ tone: 'error', message: authContent.fallback.noOrganization })
      return
    }
    if (membership) organizationContext.set(membership.organization.id)
    // Back to the page that asked for sign-in; the role guard sends them home if it isn't theirs.
    const from = (location.state as { from?: string } | null)?.from
    void navigate(from ?? home, { replace: true })
  }

  const mutation = useMutation({
    mutationFn: async (values: SignInForm) => {
      if ((await authApi.signIn(toSignInRequest(values))) === 'code') return 'code' as const
      return loadSession()
    },
    onSuccess: (result) => {
      if (result === 'code') setNeedsCode(true)
      else openDashboard(result)
    },
    onError: (error) => setBanner(signInBanner(error)),
    // The button spins and the banner shows any error.
    meta: { pending: false, success: false, error: false },
  })

  const verify = useMutation({
    mutationFn: async (code: string) => {
      await authApi.verifySignIn(code)
      return loadSession()
    },
    onSuccess: openDashboard,
    onError: (error) => setBanner({ tone: 'error', message: error.message }),
    // The button spins and the banner shows any error.
    meta: { pending: false, success: false, error: false },
  })
  const resend = useMutation({
    mutationFn: authApi.resendSignInCode,
    onError: (error) => setBanner({ tone: 'error', message: error.message }),
    meta: { pending: 'feedback.sending', success: 'feedback.auth.codeSent', error: false },
  })

  const onSubmit = form.handleSubmit((values) => {
    setBanner(null)
    mutation.mutate(values)
  })

  return {
    form,
    onSubmit,
    banner,
    isSubmitting: mutation.isPending,
    needsCode,
    /** Back to the password step. */
    cancelCode: () => {
      setBanner(null)
      setNeedsCode(false)
    },
    verifyCode: (code: string) => {
      setBanner(null)
      verify.mutate(code)
    },
    isVerifying: verify.isPending,
    resendCode: () => resend.mutate(),
  }
}
