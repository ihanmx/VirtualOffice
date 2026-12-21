import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ArrowLeft, Check } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { useCountdown } from 'usehooks-ts'
import type { z } from 'zod'
import { paths } from '@/app/router/paths'
import { Button, buttonVariants, Input, TextLink } from '@/shared/components/atoms'
import { Alert, FormField, PhoneInputField } from '@/shared/components/molecules'
import { DEFAULT_PHONE_COUNTRY } from '@/shared/utils/phone'
import { authApi } from '../api/auth.api'
import { OtpInput } from '../components/OtpInput'
import { resetConfirmSchema, resetRequestSchema } from '../schema/auth.schema'
import { OTP_LENGTH, OTP_RESEND_SECONDS } from '../utils/auth.constants'

type Step = 'request' | 'verify' | 'done'
type RequestForm = z.infer<typeof resetRequestSchema>
type ConfirmForm = z.infer<typeof resetConfirmSchema>

const subtitle = 'Enter the phone number on your account. We’ll text you a 6-digit code.'

/**
 * Reset password — source: docs/ui/00-auth/authantication 6–9.png. The SMS code, then the new
 * password with it (POST /auth/password/code, /auth/password/reset).
 */
export function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('request')
  const [resendIn, resend] = useCountdown({ countStart: OTP_RESEND_SECONDS, intervalMs: 1000 })

  const requestForm = useForm<RequestForm>({
    resolver: zodResolver(resetRequestSchema),
    defaultValues: { country: DEFAULT_PHONE_COUNTRY, phone: '' },
  })
  const confirmForm = useForm<ConfirmForm>({
    resolver: zodResolver(resetConfirmSchema),
    defaultValues: { code: '', password: '' },
  })

  const restartTimer = () => {
    resend.resetCountdown()
    resend.startCountdown()
  }

  // Buttons spin, errors show in the form, and each step's screen is the success.
  const quiet = { pending: false, success: false, error: false } as const
  const requestCode = useMutation({ mutationFn: authApi.requestPasswordCode, meta: quiet })
  const reset = useMutation({ mutationFn: authApi.resetPassword, meta: quiet })

  const sendCode = requestForm.handleSubmit((phone) =>
    requestCode.mutate(phone, {
      onSuccess: () => {
        confirmForm.reset()
        setStep('verify')
        restartTimer()
      },
    }),
  )
  const resendCode = () => requestCode.mutate(requestForm.getValues(), { onSuccess: restartTimer })
  const verify = confirmForm.handleSubmit((values) =>
    reset.mutate({ ...requestForm.getValues(), ...values }, { onSuccess: () => setStep('done') }),
  )

  if (step === 'done') {
    return (
      <section className="flex flex-col items-center text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-success-subtle text-success">
          <Check aria-hidden="true" className="size-5" />
        </span>
        <h1 className="mt-6 text-h4 font-bold text-fg-default">Password reset</h1>
        <p className="mt-4 text-body-2 text-fg-muted">
          You can now sign in with your new password.
        </p>
        <Link
          to={paths.auth.signIn}
          className={buttonVariants({ fullWidth: true, className: 'mt-8' })}
        >
          back to sign in
        </Link>
      </section>
    )
  }

  if (step === 'verify') {
    const { errors } = confirmForm.formState
    return (
      <section>
        <button
          type="button"
          onClick={() => setStep('request')}
          className="inline-flex cursor-pointer items-center gap-1 rounded-2 text-label-2 font-semibold text-fg-muted transition-colors hover:text-fg-default focus-visible:shadow-glow-sm focus-visible:outline-none"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          Change number
        </button>

        <h1 className="mt-6 text-h4 font-bold text-fg-default">Reset your password</h1>
        <p className="mt-4 max-w-99 text-body-2 text-fg-muted">{subtitle}</p>

        <form className="mt-6 flex flex-col" onSubmit={verify} noValidate>
          <div className="flex justify-center">
            <Controller
              control={confirmForm.control}
              name="code"
              render={({ field }) => (
                <OtpInput
                  value={field.value}
                  onChange={field.onChange}
                  length={OTP_LENGTH}
                  status={
                    errors.code
                      ? 'error'
                      : field.value.length === OTP_LENGTH
                        ? 'success'
                        : 'default'
                  }
                  autoFocus
                />
              )}
            />
          </div>
          {errors.code && (
            <p className="mt-2 text-center text-body-4 text-fg-error" role="alert">
              {errors.code.message}
            </p>
          )}

          <FormField
            id="reset-password"
            label="New password"
            className="mt-10"
            error={errors.password?.message}
          >
            <Input
              id="reset-password"
              aria-invalid={!!errors.password}
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              {...confirmForm.register('password')}
            />
          </FormField>

          {reset.isError && (
            <Alert tone="error" className="mt-6">
              {reset.error.message}
            </Alert>
          )}
          <Button type="submit" fullWidth className="mt-8" loading={reset.isPending}>
            Verify
          </Button>

          <p className="mt-8 text-body-3 text-fg-muted">
            Didn’t get it?{' '}
            {resendIn > 0 ? (
              <span>Resend in {resendIn}s</span>
            ) : (
              <button
                type="button"
                onClick={resendCode}
                className="cursor-pointer font-semibold text-fg-link hover:text-fg-link-hover"
              >
                Resend code
              </button>
            )}
          </p>
        </form>
      </section>
    )
  }

  return (
    <section>
      <TextLink to={paths.auth.signIn} tone="muted">
        <ArrowLeft aria-hidden="true" />
        Back to sign in
      </TextLink>

      <h1 className="mt-6 text-h4 font-bold text-fg-default">Reset your password</h1>
      <p className="mt-4 max-w-99 text-body-2 text-fg-muted">{subtitle}</p>

      <form className="mt-8 flex flex-col" onSubmit={sendCode} noValidate>
        <FormField
          id="reset-phone"
          label="Phone number"
          error={requestForm.formState.errors.phone?.message}
        >
          <PhoneInputField
            control={requestForm.control}
            name="phone"
            countryName="country"
            id="reset-phone"
          />
        </FormField>

        {requestCode.isError && (
          <Alert tone="error" className="mt-6">
            {requestCode.error.message}
          </Alert>
        )}
        <Button type="submit" fullWidth className="mt-8" loading={requestCode.isPending}>
          Send code
        </Button>
      </form>
    </section>
  )
}
