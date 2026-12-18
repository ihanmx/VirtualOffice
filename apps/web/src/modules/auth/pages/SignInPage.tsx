import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button, buttonVariants, Divider, Input, TextLink } from '@/shared/components/atoms'
import { Alert, FormField, PhoneInputField } from '@/shared/components/molecules'
import { useSignIn } from '../hooks/useSignIn'

/** Sign in — source: docs/ui/00-auth/authantication 1.png. Connected through useSignIn (SRS §4.1). */
export function SignInPage() {
  const { form, onSubmit, banner, isSubmitting } = useSignIn()
  const {
    register,
    control,
    formState: { errors },
  } = form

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
