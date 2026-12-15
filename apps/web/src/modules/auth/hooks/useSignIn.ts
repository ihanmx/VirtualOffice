import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { ApiError } from '@/services/api'
import { authApi, sessionStore } from '../api/auth.api'
import { signInDefaults, signInSchema } from '../schema/auth.schema'
import type { AuthBanner, SignInForm } from '../types/auth.types'
import { errorMessage } from '../utils/applyServerErrors'
import { AUTH_ERROR_CODES } from '../utils/auth.constants'
import { authContent } from '../utils/auth.content'
import { toSignInRequest } from '../utils/auth.mappers'

function bannerFor(error: unknown): AuthBanner {
  if (error instanceof ApiError && error.code === AUTH_ERROR_CODES.companyPending) {
    return { tone: 'warning', message: error.message || authContent.fallback.companyPending }
  }
  if (error instanceof ApiError && error.code === AUTH_ERROR_CODES.companyRejected) {
    return { tone: 'error', message: error.message || authContent.fallback.companyRejected }
  }
  return { tone: 'error', message: errorMessage(error) }
}

/** Sign-in screen logic (SRS §4.1). */
export function useSignIn() {
  const navigate = useNavigate()
  const location = useLocation()
  const [banner, setBanner] = useState<AuthBanner | null>(null)

  const form = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: signInDefaults,
    mode: 'onTouched',
  })

  const mutation = useMutation({
    mutationFn: (values: SignInForm) => authApi.signIn(toSignInRequest(values)),
    onSuccess: (session) => {
      sessionStore.save(session)
      const from = (location.state as { from?: string } | null)?.from
      navigate(from ?? paths.home, { replace: true })
    },
    onError: (error) => setBanner(bannerFor(error)),
  })

  const onSubmit = form.handleSubmit((values) => {
    setBanner(null)
    mutation.mutate(values)
  })

  return { form, onSubmit, banner, isSubmitting: mutation.isPending }
}
