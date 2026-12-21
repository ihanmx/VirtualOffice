import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ArrowLeft, Check } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import type { z } from 'zod'
import { paths } from '@/app/router/paths'
import { Button, Checkbox, Input, Select, TextLink } from '@/shared/components/atoms'
import { Alert, FormField, PhoneInputField } from '@/shared/components/molecules'
import { DEFAULT_PHONE_COUNTRY } from '@/shared/utils/phone'
import { authApi } from '../api/auth.api'
import { registerCompanySchema } from '../schema/auth.schema'
import { authContent } from '../utils/auth.content'

type RegisterForm = z.infer<typeof registerCompanySchema>

/** Register your company — source: docs/ui/00-auth/authantication 2.png. */
export function RegisterCompanyPage() {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerCompanySchema),
    defaultValues: {
      companyName: '',
      fullName: '',
      country: DEFAULT_PHONE_COUNTRY,
      phone: '',
      password: '',
      confirmPassword: '',
      studentsRange: '',
      acceptTerms: false,
    },
  })

  // The button spins, the form shows any error, and a "Request sent" screen the success.
  const send = useMutation({
    mutationFn: authApi.register,
    meta: { pending: false, success: false, error: false },
  })
  const onSubmit = handleSubmit((values) =>
    send.mutate({
      company_name: values.companyName,
      name: values.fullName,
      country: values.country,
      phone: values.phone,
      password: values.password,
      password_confirmation: values.confirmPassword,
      student_count: values.studentsRange,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      terms: values.acceptTerms,
    }),
  )

  if (send.isSuccess) {
    return (
      <section className="flex flex-col items-center text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-success-subtle text-success">
          <Check aria-hidden="true" className="size-5" />
        </span>
        <h1 className="mt-6 text-h4 font-bold text-fg-default">Request sent</h1>
        <p className="mt-4 text-body-2 text-fg-muted">
          We’ll review your company. You can sign in as soon as it’s approved.
        </p>
        <TextLink to={paths.auth.signIn} className="mt-8">
          Back to sign in
        </TextLink>
      </section>
    )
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
        <FormField id="register-company" label="Company name" error={errors.companyName?.message}>
          <Input
            id="register-company"
            autoComplete="organization"
            aria-invalid={!!errors.companyName}
            {...register('companyName')}
          />
        </FormField>

        <FormField id="register-name" label="Your full name" error={errors.fullName?.message}>
          <Input
            id="register-name"
            autoComplete="name"
            aria-invalid={!!errors.fullName}
            {...register('fullName')}
          />
        </FormField>

        <FormField id="register-phone" label="Phone number" error={errors.phone?.message}>
          <PhoneInputField
            control={control}
            name="phone"
            countryName="country"
            id="register-phone"
          />
        </FormField>

        <FormField id="register-password" label="Password" error={errors.password?.message}>
          <Input
            id="register-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            {...register('password')}
          />
        </FormField>

        <FormField
          id="register-confirm"
          label="Confirm Password"
          error={errors.confirmPassword?.message}
        >
          <Input
            id="register-confirm"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
        </FormField>

        <FormField
          id="register-students"
          label="Number of students"
          error={errors.studentsRange?.message}
        >
          <Controller
            control={control}
            name="studentsRange"
            render={({ field }) => (
              <Select
                id="register-students"
                aria-invalid={!!errors.studentsRange}
                options={authContent.studentsRangeOptions}
                placeholder="Select"
                value={field.value}
                onValueChange={field.onChange}
              />
            )}
          />
        </FormField>

        <div className="-mt-2 flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <Controller
              control={control}
              name="acceptTerms"
              render={({ field }) => (
                <Checkbox
                  id="register-terms"
                  label="I agree to the Terms and Privacy policy"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-invalid={!!errors.acceptTerms}
                />
              )}
            />
            {errors.acceptTerms && (
              <p className="text-body-4 text-fg-error" role="alert">
                {errors.acceptTerms.message}
              </p>
            )}
          </div>

          {send.isError && <Alert tone="error">{send.error.message}</Alert>}
          <Button type="submit" fullWidth loading={send.isPending}>
            Send request
          </Button>
        </div>
      </form>
    </section>
  )
}
