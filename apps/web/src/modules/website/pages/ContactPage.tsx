import { Clock, Globe, Mail, Phone, type LucideIcon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Input, Select, Textarea } from '@/shared/components/atoms'
import { Alert, FormField, PhoneInput } from '@/shared/components/molecules'
import { DEFAULT_PHONE_COUNTRY } from '@/shared/utils/phone'
import { validate, type FieldErrors } from '@/shared/utils/validate'
import { PageIntro } from '../components/PageIntro'
import { contactSchema, TEAM_SIZES, type ContactForm } from '../schema/contact.schema'

const CHANNELS: { key: string; icon: LucideIcon }[] = [
  { key: 'email', icon: Mail },
  { key: 'phone', icon: Phone },
  { key: 'hours', icon: Clock },
  { key: 'office', icon: Globe },
]

const EMPTY: ContactForm = {
  name: '',
  organization: '',
  country: DEFAULT_PHONE_COUNTRY,
  phone: '',
  email: '',
  teamSize: '',
  message: '',
}

/** Contact page — source: docs/ui/01-web/Contact.png. UI only: the form validates but sends nothing. */
export function ContactPage() {
  const { t } = useTranslation()
  const [values, setValues] = useState<ContactForm>(EMPTY)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [sent, setSent] = useState(false)

  const set = <K extends keyof ContactForm>(key: K, value: ContactForm[K]) =>
    setValues((current) => ({ ...current, [key]: value }))
  const error = (key: keyof ContactForm) => (errors[key] ? t(errors[key]) : undefined)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const found = validate(contactSchema, values)
    setErrors(found)
    setSent(Object.keys(found).length === 0)
    if (Object.keys(found).length === 0) setValues(EMPTY)
  }

  return (
    <PageIntro
      badge={t('contact.badge')}
      title={t('contact.title')}
      subtitle={t('contact.subtitle')}
    >
      <div className="mt-8 grid w-full items-start gap-6 text-start lg:grid-cols-[737px_1fr]">
        <form
          onSubmit={onSubmit}
          noValidate
          className="rounded-24 border border-line-strong bg-surface p-4"
        >
          <h2 className="text-h5 font-bold text-fg-default">{t('contact.form.title')}</h2>
          {sent && (
            <Alert tone="success" className="mt-4">
              {t('contact.form.sent')}
            </Alert>
          )}
          <div className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <FormField id="contact-name" label={t('contact.form.name')} error={error('name')}>
              <Input
                id="contact-name"
                autoComplete="name"
                aria-invalid={!!errors.name}
                value={values.name}
                onChange={(event) => set('name', event.target.value)}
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
                value={values.organization}
                onChange={(event) => set('organization', event.target.value)}
              />
            </FormField>
            <FormField id="contact-phone" label={t('contact.form.phone')} error={error('phone')}>
              <PhoneInput
                id="contact-phone"
                country={values.country}
                onCountryChange={(country) => set('country', country)}
                value={values.phone}
                onChange={(phone) => set('phone', phone)}
                aria-invalid={!!errors.phone}
              />
            </FormField>
            <FormField id="contact-email" label={t('contact.form.email')} error={error('email')}>
              <Input
                id="contact-email"
                type="email"
                autoComplete="email"
                aria-invalid={!!errors.email}
                value={values.email}
                onChange={(event) => set('email', event.target.value)}
              />
            </FormField>
            <FormField
              id="contact-size"
              label={t('contact.form.teamSize')}
              error={error('teamSize')}
              className="sm:col-span-2"
            >
              <Select
                id="contact-size"
                placeholder={t('contact.form.teamSizePlaceholder')}
                options={TEAM_SIZES.map((size) => ({ value: size, label: size }))}
                aria-invalid={!!errors.teamSize}
                value={values.teamSize}
                onChange={(event) => set('teamSize', event.target.value)}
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
                value={values.message}
                onChange={(event) => set('message', event.target.value)}
              />
            </FormField>
          </div>
          <Button type="submit" fullWidth className="mt-6">
            {t('contact.form.submit')}
          </Button>
        </form>

        <ul className="flex flex-col gap-6">
          {CHANNELS.map(({ key, icon: Icon }) => (
            <li key={key} className="flex items-center gap-2 rounded-24 bg-surface p-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-8 bg-background-primary text-brand-to">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <span>
                <span className="block text-body-3 text-fg-muted">
                  {t(`contact.channels.${key}.label`)}
                </span>
                <span className="mt-2 block text-body-1 font-semibold text-fg-default">
                  {t(`contact.channels.${key}.value`)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </PageIntro>
  )
}
