import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ArrowLeft, Check } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Trans, useTranslation } from 'react-i18next'
import type { z } from 'zod'
import { paths } from '@/app/router/paths'
import { Button, Checkbox, Input, Select, TextLink } from '@/shared/components/atoms'
import { Alert, FormField, PhoneInputField } from '@/shared/components/molecules'
import { DEFAULT_PHONE_COUNTRY } from '@/shared/utils/phone'
import { showServerErrors } from '@/shared/utils/serverErrors'
import { authApi } from '../api/auth.api'
import { registerCompanySchema } from '../schema/auth.schema'
import { STUDENT_RANGES } from '../utils/auth.constants'

type RegisterForm = z.infer<typeof registerCompanySchema>

/** API field → form field, to show the server's messages in place (e.g. phone already used). */
const SERVER_FIELDS = {
  company_name: 'companyName',
  name: 'fullName',
  phone: 'phone',
  country: 'phone',
  password: 'password',
  password_confirmation: 'confirmPassword',
  student_count: 'studentsRange',
  terms: 'acceptTerms',
} as const

/** Register your company — source: docs/ui/00-auth/authantication 2.png. */
export function RegisterCompanyPage() {
  const { t } = useTranslation()
  const {
    register,
    control,
    handleSubmit,
    setError,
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
  const [shownInFields, setShownInFields] = useState(false)
  const send = useMutation({
    mutationFn: authApi.register,
    onError: (error) => setShownInFields(showServerErrors(error, setError, SERVER_FIELDS)),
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
        <h1 className="mt-6 text-h4 font-bold text-fg-default">{t('auth.register.sentTitle')}</h1>
        <p className="mt-4 text-body-2 text-fg-muted">{t('auth.register.sentBody')}</p>
        <TextLink to={paths.auth.signIn} className="mt-8">
          {t('auth.backToSignIn')}
        </TextLink>
      </section>
    )
  }

  return (
    <section>
      <TextLink to={paths.auth.signIn} tone="muted">
        <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
        {t('auth.backToSignIn')}
      </TextLink>

      <h1 className="mt-6 text-h4 font-bold text-fg-default">{t('auth.register.title')}</h1>
      <p className="mt-4 max-w-99 text-body-2 text-fg-muted">{t('auth.register.subtitle')}</p>

      <form className="mt-8 flex flex-col gap-8" onSubmit={onSubmit} noValidate>
        <FormField
          id="register-company"
          label={t('auth.register.company')}
          error={errors.companyName?.message}
        >
          <Input
            id="register-company"
            autoComplete="organization"
            aria-invalid={!!errors.companyName}
            {...register('companyName')}
          />
        </FormField>

        <FormField
          id="register-name"
          label={t('auth.register.fullName')}
          error={errors.fullName?.message}
        >
          <Input
            id="register-name"
            autoComplete="name"
            aria-invalid={!!errors.fullName}
            {...register('fullName')}
          />
        </FormField>

        <FormField id="register-phone" label={t('auth.phone')} error={errors.phone?.message}>
          <PhoneInputField
            control={control}
            name="phone"
            countryName="country"
            id="register-phone"
          />
        </FormField>

        <FormField
          id="register-password"
          label={t('auth.password')}
          error={errors.password?.message}
        >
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
          label={t('auth.register.confirmPassword')}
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
          label={t('auth.register.students')}
          error={errors.studentsRange?.message}
        >
          <Controller
            control={control}
            name="studentsRange"
            render={({ field }) => (
              <Select
                id="register-students"
                aria-invalid={!!errors.studentsRange}
                options={STUDENT_RANGES.map((value) => ({
                  value,
                  label:
                    value === '201+' ? t('auth.register.moreThan200') : value.replace('-', '–'),
                }))}
                placeholder={t('auth.register.select')}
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
                  label={
                    <Trans
                      i18nKey="auth.register.terms"
                      components={{
                        // A new tab, so the half-filled form is not lost.
                        terms: (
                          <TextLink
                            to={paths.web.terms}
                            target="_blank"
                            className="text-body-3 underline"
                          />
                        ),
                      }}
                    />
                  }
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

          {send.isError && !shownInFields && <Alert tone="error">{send.error.message}</Alert>}
          <Button type="submit" fullWidth loading={send.isPending}>
            {t('auth.register.submit')}
          </Button>
        </div>
      </form>
    </section>
  )
}
