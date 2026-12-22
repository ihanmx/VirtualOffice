import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button, Input, Select } from '@/shared/components/atoms'
import { Alert, FormField, Modal, PhoneInputField } from '@/shared/components/molecules'
import { DEFAULT_PHONE_COUNTRY, toE164 } from '@/shared/utils/phone'
import { showServerErrors } from '@/shared/utils/serverErrors'
import { timeZoneOptions } from '@/shared/utils/timeZone'
import type { PlatformOrganization } from '../../api/platform.api'
import { useCreateOrganization } from '../../hooks/useOrganizations'
import { organizationSchema, type OrganizationForm } from '../../schema/organization.schema'

export interface CreateOrganizationDialogProps {
  onClose: () => void
  onCreated: (organization: PlatformOrganization) => void
}

const DEFAULTS: OrganizationForm = {
  name: '',
  slug: '',
  timezone: 'Africa/Cairo',
  adminName: '',
  country: DEFAULT_PHONE_COUNTRY,
  phone: '',
}

/** API field → form field, for the server's validation messages. */
const FIELDS = {
  name: 'name',
  slug: 'slug',
  timezone: 'timezone',
  'admin.name': 'adminName',
  'admin.phone': 'phone',
} as const

/** Add a company without a registration: its details and its first admin. Mount only while open. */
export function CreateOrganizationDialog({ onClose, onCreated }: CreateOrganizationDialogProps) {
  const { t } = useTranslation()
  const zones = useMemo(() => timeZoneOptions(), [])
  const create = useCreateOrganization()
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<OrganizationForm>({
    resolver: zodResolver(organizationSchema),
    defaultValues: DEFAULTS,
  })

  const message = (field: keyof OrganizationForm) => {
    const text = errors[field]?.message
    // Ours are i18n keys; the server's are ready to show.
    return text && (errors[field]?.type === 'server' ? text : t(text))
  }

  const submit = handleSubmit(async ({ name, slug, timezone, adminName, country, phone }) => {
    const e164 = toE164(country, phone)
    if (!e164) return
    try {
      onCreated(
        await create.mutateAsync({
          name,
          slug: slug || undefined,
          timezone,
          admin: { name: adminName, phone: e164 },
        }),
      )
    } catch (error) {
      // Fields that have a place show their message; otherwise the alert below does.
      if (showServerErrors(error, setError, FIELDS)) create.reset()
    }
  })

  return (
    <Modal
      open
      onOpenChange={(open) => !open && !create.isPending && onClose()}
      title={t('platform.create.title')}
      description={t('platform.create.description')}
      footer={
        <>
          <Button
            variant="neutral"
            size="md"
            className="border-line-strong px-4"
            disabled={create.isPending}
            onClick={onClose}
          >
            {t('common.cancel')}
          </Button>
          <Button
            size="md"
            className="px-4"
            type="submit"
            form="organization-form"
            loading={create.isPending}
          >
            {t('platform.create.submit')}
          </Button>
        </>
      }
    >
      <form id="organization-form" noValidate onSubmit={submit}>
        <fieldset disabled={create.isPending} className="grid gap-6 sm:grid-cols-2">
          {create.error && (
            <Alert tone="error" className="sm:col-span-2">
              {create.error.message}
            </Alert>
          )}
          <FormField
            id="organization-name"
            label={t('auth.register.company')}
            error={message('name')}
          >
            <Input
              id="organization-name"
              autoComplete="off"
              maxLength={120}
              aria-invalid={!!errors.name}
              {...register('name')}
            />
          </FormField>
          <FormField
            id="organization-slug"
            label={t('platform.create.slug')}
            error={message('slug')}
            hint={t('platform.create.slugHint')}
          >
            <Input
              id="organization-slug"
              dir="ltr"
              autoComplete="off"
              maxLength={60}
              aria-invalid={!!errors.slug}
              {...register('slug')}
            />
          </FormField>
          <FormField
            id="organization-timezone"
            label={t('platform.timezone')}
            error={message('timezone')}
            className="sm:col-span-2"
          >
            <Controller
              control={control}
              name="timezone"
              render={({ field }) => (
                <Select
                  id="organization-timezone"
                  options={zones}
                  value={field.value}
                  onValueChange={field.onChange}
                  aria-invalid={!!errors.timezone}
                />
              )}
            />
          </FormField>
          <FormField
            id="organization-admin"
            label={t('platform.create.adminName')}
            error={message('adminName')}
          >
            <Input
              id="organization-admin"
              autoComplete="off"
              maxLength={120}
              aria-invalid={!!errors.adminName}
              {...register('adminName')}
            />
          </FormField>
          <FormField
            id="organization-phone"
            label={t('platform.create.adminPhone')}
            error={message('phone')}
          >
            <PhoneInputField
              control={control}
              name="phone"
              countryName="country"
              id="organization-phone"
            />
          </FormField>
        </fieldset>
      </form>
    </Modal>
  )
}
