import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useCountdown } from '@/shared/hooks/useCountdown'
import { authApi } from '../api/auth.api'
import type { OtpStatus } from '../components/OtpInput'
import {
  resetConfirmDefaults,
  resetConfirmSchema,
  resetRequestDefaults,
  resetRequestSchema,
} from '../schema/auth.schema'
import type { ResetConfirmForm, ResetRequestForm, ResetStep } from '../types/auth.types'
import { applyServerErrors, errorMessage } from '../utils/applyServerErrors'
import { OTP_LENGTH, OTP_RESEND_SECONDS } from '../utils/auth.constants'
import { toResetRequestRequest } from '../utils/auth.mappers'

/**
 * Forgot-password flow: request code → verify code + new password → done (SRS §4.2).
 * The phone (E.164) is kept in memory only, never in the URL.
 */
export function usePasswordReset() {
  const [step, setStep] = useState<ResetStep>('request')
  const [phone, setPhone] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const resend = useCountdown()

  const requestForm = useForm<ResetRequestForm>({
    resolver: zodResolver(resetRequestSchema),
    defaultValues: resetRequestDefaults,
    mode: 'onTouched',
  })

  const confirmForm = useForm<ResetConfirmForm>({
    resolver: zodResolver(resetConfirmSchema),
    defaultValues: resetConfirmDefaults,
    mode: 'onTouched',
  })

  const requestMutation = useMutation({
    mutationFn: (e164: string) => authApi.requestPasswordReset({ phone: e164 }),
    onSuccess: () => {
      setStep('verify')
      resend.start(OTP_RESEND_SECONDS)
    },
    onError: (error) => {
      if (!applyServerErrors(error, requestForm.setError, { phone: 'phone' })) {
        setFormError(errorMessage(error))
      }
    },
  })

  const confirmMutation = useMutation({
    mutationFn: (values: ResetConfirmForm) =>
      authApi.resetPassword({ phone: phone ?? '', code: values.code, password: values.password }),
    onSuccess: () => setStep('done'),
    onError: (error) => {
      if (!applyServerErrors(error, confirmForm.setError, { code: 'code', password: 'password' })) {
        setFormError(errorMessage(error))
      }
    },
  })

  const onRequest = requestForm.handleSubmit((values) => {
    setFormError(null)
    const { phone: e164 } = toResetRequestRequest(values)
    setPhone(e164)
    requestMutation.mutate(e164)
  })

  const onConfirm = confirmForm.handleSubmit((values) => {
    setFormError(null)
    confirmMutation.mutate(values)
  })

  const onResend = () => {
    if (!phone || resend.isRunning) return
    setFormError(null)
    confirmForm.resetField('code')
    requestMutation.mutate(phone)
  }

  const onChangeNumber = () => {
    setFormError(null)
    confirmForm.reset(resetConfirmDefaults)
    setStep('request')
  }

  const code = useWatch({ control: confirmForm.control, name: 'code' })
  const codeError = confirmForm.formState.errors.code?.message
  const codeStatus: OtpStatus = codeError
    ? 'error'
    : code.length === OTP_LENGTH
      ? 'success'
      : 'default'

  return {
    step,
    formError,
    requestForm,
    confirmForm,
    onRequest,
    onConfirm,
    onResend,
    onChangeNumber,
    isRequesting: requestMutation.isPending,
    isVerifying: confirmMutation.isPending,
    resendIn: resend.remaining,
    codeStatus,
    otpLength: OTP_LENGTH,
  }
}
