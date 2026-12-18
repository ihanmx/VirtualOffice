import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router'
import { organizationContext } from '@/services/api'
import { DEFAULT_PHONE_COUNTRY } from '@/shared/utils/phone'
import { authApi, authKeys } from '../api/auth.api'
import { signInSchema } from '../schema/auth.schema'
import type { AuthBanner, SignInForm } from '../types/auth.types'
import { authContent } from '../utils/auth.content'
import { signInBanner } from '../utils/auth.errors'
import { toSignInRequest } from '../utils/auth.mappers'
import { homeForRole, pickMembership } from '../utils/roles'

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

  const mutation = useMutation({
    mutationFn: async (values: SignInForm) => {
      await authApi.signIn(toSignInRequest(values))
      // staleTime 0: always ask the server for the new session, never a cached "signed out".
      return queryClient.query({ queryKey: authKeys.me, queryFn: authApi.me, staleTime: 0 })
    },
    onSuccess: (user) => {
      const membership = user ? pickMembership(user.memberships, organizationContext.get()) : null
      if (!membership) {
        setBanner({ tone: 'error', message: authContent.fallback.noOrganization })
        return
      }
      organizationContext.set(membership.organization.id)
      // Back to the page that asked for sign-in; the role guard sends them home if it isn't theirs.
      const from = (location.state as { from?: string } | null)?.from
      void navigate(from ?? homeForRole(membership.role), { replace: true })
    },
    onError: (error) => setBanner(signInBanner(error)),
  })

  const onSubmit = form.handleSubmit((values) => {
    setBanner(null)
    mutation.mutate(values)
  })

  return { form, onSubmit, banner, isSubmitting: mutation.isPending }
}
