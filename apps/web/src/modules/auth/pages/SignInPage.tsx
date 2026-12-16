import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button, buttonVariants, Divider, Input, TextLink } from '@/shared/components/atoms'
import { FormField, PhoneInput } from '@/shared/components/molecules'
import { DEFAULT_PHONE_COUNTRY } from '@/shared/utils/phone'
import { signInSchema } from '../schema/auth.schema'
import { validate, type FieldErrors } from '@/shared/utils/validate'

/** Sign in — source: docs/ui/00-auth/authantication 1.png (UI only, not connected to the API). */
export function SignInPage() {
  const [country, setCountry] = useState<string>(DEFAULT_PHONE_COUNTRY)
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    setErrors(validate(signInSchema, { country, phone, password }))
  }

  return (
    <section>
      <h1 className="text-h4 font-bold text-fg-default">Sign in</h1>
      <p className="mt-6.5 max-w-93 text-body-2 leading-5.5 text-fg-muted">
        Students and companies sign in with their phone number and password.
      </p>

      <form className="mt-6 flex flex-col" onSubmit={onSubmit} noValidate>
        <div className="flex flex-col gap-6">
          <FormField id="sign-in-phone" label="Phone number" error={errors.phone}>
            <PhoneInput
              id="sign-in-phone"
              country={country}
              onCountryChange={setCountry}
              value={phone}
              onChange={setPhone}
              aria-invalid={!!errors.phone}
            />
          </FormField>

          <FormField id="sign-in-password" label="Password" error={errors.password}>
            <Input
              id="sign-in-password"
              type="password"
              autoComplete="current-password"
              placeholder="password"
              className="placeholder:font-semibold"
              aria-invalid={!!errors.password}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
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
