import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useCountdown } from 'usehooks-ts'
import { paths } from '@/app/router/paths'
import { Button, buttonVariants, Divider, Input, TextLink } from '@/shared/components/atoms'
import { Alert, FormField, PhoneInputField } from '@/shared/components/molecules'
import { OtpInput } from '../components/OtpInput'
import { useSignIn } from '../hooks/useSignIn'
import { OTP_LENGTH, OTP_RESEND_SECONDS } from '../utils/auth.constants'

/** Sign in — source: docs/ui/00-auth/authantication 1.png. Connected through useSignIn (SRS §4.1). */
export function SignInPage() {
  const signIn = useSignIn()
  const { form, onSubmit, banner, isSubmitting } = signIn
  const {
    register,
    control,
    formState: { errors },
  } = form

  if (signIn.needsCode) return <SignInCodeStep {...signIn} />

  return (
    <section>
      <h1 className="text-h4 font-bold text-fg-default">Sign in</h1>
      <p className="mt-6.5 max-w-93 text-body-2 leading-5.5 text-fg-muted">
        Students and companies sign in with their phone number and password.
      </p>

      {banner && (
        <Alert tone={banner.tone} className="mt-6">
          {banner.message}
        </Alert>
      )}

      <form className="mt-6 flex flex-col" onSubmit={onSubmit} noValidate>
        <div className="flex flex-col gap-6">
          <FormField id="sign-in-phone" label="Phone number" error={errors.phone?.message}>
            <PhoneInputField
              control={control}
              name="phone"
              countryName="country"
              id="sign-in-phone"
            />
          </FormField>

          <FormField id="sign-in-password" label="Password" error={errors.password?.message}>
            <Input
              id="sign-in-password"
              type="password"
              autoComplete="current-password"
              placeholder="password"
              className="placeholder:font-semibold"
              aria-invalid={!!errors.password}
              {...register('password')}
            />
          </FormField>
        </div>

        <TextLink to={paths.auth.forgotPassword} className="mt-6 self-end">
          Forgot password?
        </TextLink>

        <Button type="submit" fullWidth className="mt-8" loading={isSubmitting}>
          sign in
        </Button>
      </form>

      <Divider label="or" className="mt-6" />

      <Link
        to={paths.auth.registerCompany}
        className={buttonVariants({ variant: 'neutral', fullWidth: true, className: 'mt-8' })}
      >
        Register your company
      </Link>

      <p className="mt-8 px-13.75 text-body-3 text-fg-muted">
        Students don’t register. Sign in with the account your company created for you.
      </p>
    </section>
  )
}

/** Two-step verification: the 6-digit SMS code (POST /auth/login/verify, /auth/login/code). */
function SignInCodeStep({
  banner,
  cancelCode,
  verifyCode,
  isVerifying,
  resendCode,
}: ReturnType<typeof useSignIn>) {
  const [code, setCode] = useState('')
  const [resendIn, timer] = useCountdown({ countStart: OTP_RESEND_SECONDS, intervalMs: 1000 })
  const { startCountdown } = timer
  useEffect(startCountdown, [startCountdown])
  const complete = code.length === OTP_LENGTH

  return (
    <section>
      <button
        type="button"
        onClick={cancelCode}
        className="inline-flex cursor-pointer items-center gap-1 rounded-2 text-label-2 font-semibold text-fg-muted transition-colors hover:text-fg-default focus-visible:shadow-glow-sm focus-visible:outline-none"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Back
      </button>

      <h1 className="mt-6 text-h4 font-bold text-fg-default">Enter the code</h1>
      <p className="mt-4 max-w-99 text-body-2 text-fg-muted">
        Two-step verification is on. We texted a 6-digit code to your phone.
      </p>

      {banner && (
        <Alert tone={banner.tone} className="mt-6">
          {banner.message}
        </Alert>
      )}

      <form
        className="mt-6 flex flex-col"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (complete) verifyCode(code)
        }}
      >
        <div className="flex justify-center">
          <OtpInput
            value={code}
            onChange={setCode}
            length={OTP_LENGTH}
            status={complete ? 'success' : 'default'}
            autoFocus
          />
        </div>
        <Button type="submit" fullWidth className="mt-8" disabled={!complete || isVerifying}>
          Verify
        </Button>
        <p className="mt-8 text-body-3 text-fg-muted">
          Didn’t get it?{' '}
          {resendIn > 0 ? (
            <span>Resend in {resendIn}s</span>
          ) : (
            <button
              type="button"
              onClick={() => {
                resendCode()
                timer.resetCountdown()
                timer.startCountdown()
              }}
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
