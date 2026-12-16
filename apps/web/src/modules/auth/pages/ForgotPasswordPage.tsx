import { ArrowLeft, Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button, buttonVariants, Input, TextLink } from '@/shared/components/atoms'
import { FormField, PhoneInput } from '@/shared/components/molecules'
import { useCountdown } from '@/shared/hooks/useCountdown'
import { DEFAULT_PHONE_COUNTRY } from '@/shared/utils/phone'
import { OtpInput } from '../components/OtpInput'
import { resetConfirmSchema, resetRequestSchema } from '../schema/auth.schema'
import { OTP_LENGTH, OTP_RESEND_SECONDS } from '../utils/auth.constants'
import { validate, type FieldErrors } from '@/shared/utils/validate'

type Step = 'request' | 'verify' | 'done'

const subtitle = 'Enter the phone number on your account. We’ll text you a 4-digit code.'

/**
 * Reset password — source: docs/ui/00-auth/authantication 6–9.png (UI only).
 * Steps move on button clicks; no request is sent.
 */
export function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('request')
  const [country, setCountry] = useState<string>(DEFAULT_PHONE_COUNTRY)
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const resend = useCountdown()

  const sendCode = (event: FormEvent) => {
    event.preventDefault()
    const found = validate(resetRequestSchema, { country, phone })
    setErrors(found)
    if (Object.keys(found).length) return
    setCode('')
    setStep('verify')
    resend.start(OTP_RESEND_SECONDS)
  }

  const verify = (event: FormEvent) => {
    event.preventDefault()
    const found = validate(resetConfirmSchema, { code, password })
    setErrors(found)
    if (Object.keys(found).length) return
    setStep('done')
  }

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
    return (
      <section>
        <button
          type="button"
          onClick={() => {
            setErrors({})
            setStep('request')
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-2 text-label-2 font-semibold text-fg-muted transition-colors hover:text-fg-default focus-visible:shadow-glow-sm focus-visible:outline-none"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          Change number
        </button>

        <h1 className="mt-6 text-h4 font-bold text-fg-default">Reset your password</h1>
        <p className="mt-4 max-w-99 text-body-2 text-fg-muted">{subtitle}</p>

        <form className="mt-6 flex flex-col" onSubmit={verify} noValidate>
          <div className="flex justify-center">
            <OtpInput
              value={code}
              onChange={setCode}
              length={OTP_LENGTH}
              status={errors.code ? 'error' : code.length === OTP_LENGTH ? 'success' : 'default'}
              autoFocus
            />
          </div>
          {errors.code && (
            <p className="mt-2 text-center text-body-4 text-fg-error" role="alert">
              {errors.code}
            </p>
          )}

          <FormField
            id="reset-password"
            label="New password"
            className="mt-10"
            error={errors.password}
          >
            <Input
              id="reset-password"
              aria-invalid={!!errors.password}
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </FormField>

          <Button type="submit" fullWidth className="mt-8">
            Verify
          </Button>

          <p className="mt-8 text-body-3 text-fg-muted">
            Didn’t get it?{' '}
            {resend.isRunning ? (
              <span>Resend in {resend.remaining}s</span>
            ) : (
              <button
                type="button"
                onClick={() => resend.start(OTP_RESEND_SECONDS)}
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
        <FormField id="reset-phone" label="Phone number" error={errors.phone}>
          <PhoneInput
            id="reset-phone"
            country={country}
            onCountryChange={setCountry}
            value={phone}
            onChange={setPhone}
            aria-invalid={!!errors.phone}
          />
        </FormField>

        <Button type="submit" fullWidth className="mt-8">
          Send code
        </Button>
      </form>
    </section>
  )
}
