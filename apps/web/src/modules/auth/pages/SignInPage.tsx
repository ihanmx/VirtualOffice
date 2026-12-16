import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import type { z } from 'zod'
import { paths } from '@/app/router/paths'
import { Button, buttonVariants, Divider, Input, TextLink } from '@/shared/components/atoms'
import { FormField, PhoneInputField } from '@/shared/components/molecules'
import { DEFAULT_PHONE_COUNTRY } from '@/shared/utils/phone'
import { signInSchema } from '../schema/auth.schema'

type SignInForm = z.infer<typeof signInSchema>

/** Sign in — source: docs/ui/00-auth/authantication 1.png (UI only, not connected to the API). */
export function SignInPage() {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: { country: DEFAULT_PHONE_COUNTRY, phone: '', password: '' },
  })

  // TODO(api): call the sign-in endpoint when the backend is connected.
  const onSubmit = handleSubmit(() => {})

  return (
    <section>
      <h1 className="text-h4 font-bold text-fg-default">Sign in</h1>
      <p className="mt-6.5 max-w-93 text-body-2 leading-5.5 text-fg-muted">
        Students and companies sign in with their phone number and password.
      </p>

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

        <Button type="submit" fullWidth className="mt-8">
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
