import { ArrowLeft } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { paths } from '@/app/router/paths'
import { Button, Checkbox, Input, Select, TextLink } from '@/shared/components/atoms'
import { FormField, PhoneInput } from '@/shared/components/molecules'
import { DEFAULT_PHONE_COUNTRY } from '@/shared/utils/phone'
import { registerCompanySchema } from '../schema/auth.schema'
import { authContent } from '../utils/auth.content'
import { validate, type FieldErrors } from '@/shared/utils/validate'

/** Register your company — source: docs/ui/00-auth/authantication 2.png (UI only). */
export function RegisterCompanyPage() {
  const [values, setValues] = useState({
    companyName: '',
    fullName: '',
    country: DEFAULT_PHONE_COUNTRY as string,
    phone: '',
    password: '',
    confirmPassword: '',
    studentsRange: '',
    acceptTerms: false,
  })

  const [errors, setErrors] = useState<FieldErrors>({})

  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) =>
    setValues((current) => ({ ...current, [key]: value }))

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    setErrors(validate(registerCompanySchema, values))
  }

  return (
    <section>
      <TextLink to={paths.auth.signIn} tone="muted">
        <ArrowLeft aria-hidden="true" />
        Back to sign in
      </TextLink>

      <h1 className="mt-6 text-h4 font-bold text-fg-default">Register your company</h1>
      <p className="mt-4 max-w-99 text-body-2 text-fg-muted">
        Send a request. Once an admin approves it, you can sign in and create accounts for your
        students.
      </p>

      <form className="mt-8 flex flex-col gap-8" onSubmit={onSubmit} noValidate>
        <FormField id="register-company" label="Company name" error={errors.companyName}>
          <Input
            id="register-company"
            aria-invalid={!!errors.companyName}
            autoComplete="organization"
            value={values.companyName}
            onChange={(event) => set('companyName', event.target.value)}
          />
        </FormField>

        <FormField id="register-name" label="Your full name" error={errors.fullName}>
          <Input
            id="register-name"
            aria-invalid={!!errors.fullName}
            autoComplete="name"
            value={values.fullName}
            onChange={(event) => set('fullName', event.target.value)}
          />
        </FormField>

        <FormField id="register-phone" label="Phone number" error={errors.phone}>
          <PhoneInput
            id="register-phone"
            aria-invalid={!!errors.phone}
            country={values.country}
            onCountryChange={(country) => set('country', country)}
            value={values.phone}
            onChange={(phone) => set('phone', phone)}
          />
        </FormField>

        <FormField id="register-password" label="Password" error={errors.password}>
          <Input
            id="register-password"
            aria-invalid={!!errors.password}
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={(event) => set('password', event.target.value)}
          />
        </FormField>

        <FormField id="register-confirm" label="Confirm Password" error={errors.confirmPassword}>
          <Input
            id="register-confirm"
            aria-invalid={!!errors.confirmPassword}
            type="password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={(event) => set('confirmPassword', event.target.value)}
          />
        </FormField>

        <FormField id="register-students" label="Number of students" error={errors.studentsRange}>
          <Select
            id="register-students"
            aria-invalid={!!errors.studentsRange}
            options={authContent.studentsRangeOptions}
            placeholder="Select"
            value={values.studentsRange}
            onChange={(event) => set('studentsRange', event.target.value)}
          />
        </FormField>

        <div className="-mt-2 flex flex-col gap-8">
          <Checkbox
            id="register-terms"
            label="I agree to the Terms and Privacy policy"
            checked={values.acceptTerms}
            onChange={(event) => set('acceptTerms', event.target.checked)}
            aria-invalid={!!errors.acceptTerms}
          />
          {errors.acceptTerms && (
            <p className="-mt-6 text-body-4 text-fg-error" role="alert">
              {errors.acceptTerms}
            </p>
          )}

          <Button type="submit" fullWidth>
            Send request
          </Button>
        </div>
      </form>
    </section>
  )
}
