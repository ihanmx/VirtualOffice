import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Clock, Globe, Mail, Phone, type LucideIcon } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { Button, Input, Select, Textarea } from '@/shared/components/atoms'
import { Alert, FormField, PhoneInputField } from '@/shared/components/molecules'
import { DEFAULT_PHONE_COUNTRY, toE164 } from '@/shared/utils/phone'
import { useSiteText } from '../hooks/useSiteText'
import { websiteApi } from '../api/website.api'
import { useApiLocale } from '../hooks/useApiLocale'
import { PageIntro } from '../components/PageIntro'
import { SiteLink } from '../components/SiteLink'
import { contactSchema, TEAM_SIZES, type ContactForm } from '../schema/contact.schema'
import { isSiteLink } from '../utils/siteLinks'

const CHANNELS: { key: string; icon: LucideIcon }[] = [
  { key: 'email', icon: Mail },
  { key: 'phone', icon: Phone },
  { key: 'hours', icon: Clock },
  { key: 'office', icon: Globe },
]

interface Channel {
  label: string
  value: string
  /** Only in the backend's text: an email address or a phone number to open. */
  to?: string
}

const EMPTY: ContactForm = {
  name: '',
  organization: '',
  country: DEFAULT_PHONE_COUNTRY,
  phone: '',
  email: '',
  teamSize: '',
  message: '',
}

/** Contact page — source: docs/ui/01-web/Contact.png. Sends the message to the platform team. */
export function ContactPage() {
  const { t, list } = useSiteText('contact')
  const channels = list<Channel>(
    'contact.channels',
    CHANNELS.map(({ key }) => ({
      label: t(`contact.channels.${key}.label`),
      value: t(`contact.channels.${key}.value`),
    })),
  )
  const sizes = list('contact.form.sizes', TEAM_SIZES)
  const locale = useApiLocale()
  // The button spins and the form shows "sent" or the error.
  const send = useMutation({
    mutationFn: websiteApi.contact,
    meta: { pending: false, success: false, error: false },
  })
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactForm>({ resolver: zodResolver(contactSchema), defaultValues: EMPTY })

  /** Schema messages are i18n keys. */
  const error = (key: keyof ContactForm) => {
    const message = errors[key]?.message
    return message ? t(message) : undefined
  }

  const onSubmit = handleSubmit((values) =>
    send.mutate(
      {
        name: values.name,
        organization: values.organization,
        email: values.email,
        phone: values.phone ? toE164(values.country, values.phone) : null,
        team_size: values.teamSize || null,
        message: values.message,
        locale,
      },
      { onSuccess: () => reset(EMPTY) },
    ),
  )

  return (
    <PageIntro
      badge={t('contact.badge')}
      title={t('contact.title')}
      subtitle={t('contact.subtitle')}
    >
      <div className="mt-8 grid w-full items-start gap-6 text-start lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:grid-cols-[737px_1fr]">
        <form
          onSubmit={onSubmit}
          noValidate
          className="rounded-24 border border-line-strong bg-surface p-4"
        >
          <h2 className="text-h5 font-bold text-fg-default">{t('contact.form.title')}</h2>
          {send.isSuccess && (
            <Alert tone="success" className="mt-4">
              {t('contact.form.sent')}
            </Alert>
          )}
          {send.isError && (
            <Alert tone="error" className="mt-4">
              {send.error.message}
            </Alert>
          )}
          <div className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <FormField id="contact-name" label={t('contact.form.name')} error={error('name')}>
              <Input
                id="contact-name"
                autoComplete="name"
                aria-invalid={!!errors.name}
                {...register('name')}
              />
            </FormField>
            <FormField
              id="contact-org"
              label={t('contact.form.organization')}
              error={error('organization')}
            >
              <Input
                id="contact-org"
                autoComplete="organization"
                aria-invalid={!!errors.organization}
                {...register('organization')}
              />
            </FormField>
            <FormField id="contact-phone" label={t('contact.form.phone')} error={error('phone')}>
              <PhoneInputField
                control={control}
                name="phone"
                countryName="country"
                id="contact-phone"
              />
            </FormField>
            <FormField id="contact-email" label={t('contact.form.email')} error={error('email')}>
              <Input
                id="contact-email"
                type="email"
                autoComplete="email"
                aria-invalid={!!errors.email}
                {...register('email')}
              />
            </FormField>
            <FormField
              id="contact-size"
              label={t('contact.form.teamSize')}
              error={error('teamSize')}
              className="sm:col-span-2"
            >
              <Controller
                control={control}
                name="teamSize"
                render={({ field }) => (
                  <Select
                    id="contact-size"
                    placeholder={t('contact.form.teamSizePlaceholder')}
                    options={sizes.map((size) => ({ value: size, label: size }))}
                    aria-invalid={!!errors.teamSize}
                    value={field.value}
                    onValueChange={field.onChange}
                  />
                )}
              />
            </FormField>
            <FormField
              id="contact-message"
              label={t('contact.form.message')}
              error={error('message')}
              className="sm:col-span-2"
            >
              <Textarea
                id="contact-message"
                aria-invalid={!!errors.message}
                {...register('message')}
              />
            </FormField>
          </div>
          <Button type="submit" fullWidth className="mt-6" loading={send.isPending}>
            {t('contact.form.submit')}
          </Button>
        </form>

        <ul className="flex flex-col gap-3 sm:gap-6">
          {channels.map(({ label, value, to }, index) => {
            const { icon: Icon } = CHANNELS[index] ?? CHANNELS[0]!
            return (
              <li key={label} className="flex items-center gap-2 rounded-24 bg-surface p-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-8 bg-background-primary text-brand-to">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span>
                  <span className="block text-body-3 text-fg-muted">{label}</span>
                  {/* "+20 10…" keeps its order inside Arabic text. */}
                  <span className="mt-2 block text-body-1 font-semibold text-fg-default">
                    {isSiteLink(to) ? (
                      <SiteLink to={to} className="hover:text-fg-link-hover">
                        <bdi>{value}</bdi>
                      </SiteLink>
                    ) : (
                      <bdi>{value}</bdi>
                    )}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </PageIntro>
  )
}
