import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { Controller, useForm, type FieldPath } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/services/api'
import { Button, Checkbox, Input, Textarea } from '@/shared/components/atoms'
import { Alert, FormField, Modal, SegmentedControl } from '@/shared/components/molecules'
import { showServerErrors } from '@/shared/utils/serverErrors'
import { PLAN_LIMITS } from '../../api/plans.api'
import { planSchema, type PlanForm } from '../../schema/plan.schema'
import { humanize } from '@/shared/utils/labels'
import { PLAN_LANGUAGES, type PlanLanguage } from '../../utils/plans'

export interface PlanDialogProps {
  mode: 'create' | 'edit'
  initial: PlanForm
  currency: string
  features: string[]
  /** Keys in use: a new plan needs its own. */
  takenKeys: string[]
  /** Why the last try failed: the dialog is open again with what was typed. */
  failure?: Error
  onClose: () => void
  onSave: (values: PlanForm) => void
}

const WORDING = ['name', 'badge', 'blurb', 'highlights', 'ctaLabel', 'ctaTo'] as const
const LONG = new Set<string>(['blurb', 'highlights'])

/** API field → form field, for the server's validation messages. */
const SERVER_FIELDS: Record<string, FieldPath<PlanForm>> = Object.fromEntries([
  ...['key', 'price', 'sort', ...PLAN_LIMITS].map((name) => [name, name]),
  ...PLAN_LANGUAGES.flatMap((language) => [
    ...WORDING.slice(0, 4).map((name) => [`content.${language}.${name}`, `${language}.${name}`]),
    [`content.${language}.cta.label`, `${language}.ctaLabel`],
    [`content.${language}.cta.to`, `${language}.ctaTo`],
  ]),
])

/** Create or edit a plan: price, limits, features and its text in both languages. */
export function PlanDialog({
  mode,
  initial,
  currency,
  features,
  takenKeys,
  failure,
  onClose,
  onSave,
}: PlanDialogProps) {
  const { t } = useTranslation()
  const [language, setLanguage] = useState<PlanLanguage>('en')
  const { register, control, handleSubmit, setError, getFieldState, formState } = useForm<PlanForm>(
    { resolver: zodResolver(planSchema), defaultValues: initial },
  )

  useEffect(() => {
    if (failure) showServerErrors(failure, setError, SERVER_FIELDS)
  }, [failure, setError])

  const message = (field: FieldPath<PlanForm>) => {
    const error = getFieldState(field, formState).error
    // Ours are i18n keys; the server's are ready to show.
    return error?.message && (error.type === 'server' ? error.message : t(error.message))
  }

  const submit = handleSubmit(
    (values) => {
      if (mode === 'create' && takenKeys.includes(values.key)) {
        setError('key', { message: 'platform.plans.errors.keyTaken' }, { shouldFocus: true })
        return
      }
      onSave(values)
    },
    // Show the language that has the mistake.
    (errors) => {
      if (!errors[language]) setLanguage(PLAN_LANGUAGES.find((item) => errors[item]) ?? language)
    },
  )

  const input = (
    name: FieldPath<PlanForm>,
    label: string,
    props: { hint?: string; disabled?: boolean; numeric?: boolean; ltr?: boolean } = {},
  ) => {
    const id = `plan-${name.replace('.', '-')}`
    const error = message(name)
    return (
      <FormField key={name} id={id} label={label} error={error} hint={props.hint}>
        <Input
          id={id}
          autoComplete="off"
          inputMode={props.numeric ? 'decimal' : undefined}
          dir={props.ltr ? 'ltr' : undefined}
          readOnly={props.disabled}
          aria-invalid={!!error}
          {...register(name)}
        />
      </FormField>
    )
  }

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={t(mode === 'create' ? 'platform.plans.new' : 'platform.plans.editTitle')}
      description={t('platform.plans.dialogDescription')}
      className="max-w-200"
      footer={
        <>
          <Button variant="neutral" size="md" className="border-line-strong px-4" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button size="md" className="px-4" type="submit" form="plan-form">
            {t(mode === 'create' ? 'platform.plans.create' : 'common.save')}
          </Button>
        </>
      }
    >
      <form id="plan-form" noValidate onSubmit={submit} className="flex flex-col gap-6">
        {failure && (
          <Alert tone="error">
            {failure instanceof ApiError ? failure.message : t('feedback.failed')}
          </Alert>
        )}
        <div className="grid items-start gap-4 sm:grid-cols-3">
          {input('key', t('platform.plans.key'), {
            hint: t(mode === 'create' ? 'platform.plans.keyHint' : 'platform.plans.keyFixed'),
            disabled: mode === 'edit',
            ltr: true,
          })}
          {input('price', t('platform.plans.price', { currency }), { numeric: true })}
          {input('sort', t('platform.plans.sort'), {
            numeric: true,
            hint: t('platform.plans.sortHint'),
          })}
        </div>

        <fieldset>
          <legend className="mb-1 text-body-2 font-semibold text-fg-default">
            {t('platform.plans.limitsTitle')}
          </legend>
          <p className="mb-4 text-body-4 text-fg-muted">{t('platform.plans.limitsHint')}</p>
          <div className="grid items-start gap-4 sm:grid-cols-3">
            {PLAN_LIMITS.map((key) =>
              input(key, t(`platform.plans.limits.${key}`), { numeric: true }),
            )}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-4 text-body-2 font-semibold text-fg-default">
            {t('platform.plans.featuresTitle')}
          </legend>
          <Controller
            control={control}
            name="features"
            render={({ field }) => (
              <div className="grid gap-3 sm:grid-cols-3">
                {features.map((feature) => (
                  <Checkbox
                    key={feature}
                    id={`plan-feature-${feature}`}
                    label={t(`platform.plans.features.${feature}`, {
                      defaultValue: humanize(feature),
                    })}
                    checked={field.value.includes(feature)}
                    onCheckedChange={(checked) =>
                      field.onChange(
                        checked
                          ? [...field.value, feature]
                          : field.value.filter((item) => item !== feature),
                      )
                    }
                  />
                ))}
              </div>
            )}
          />
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 text-body-2 font-semibold text-fg-default">
            {t('platform.plans.wording')}
          </legend>
          <SegmentedControl
            label={t('platform.site.language')}
            variant="muted"
            value={language}
            onChange={setLanguage}
            className="self-start"
            itemClassName="text-body-3"
            options={PLAN_LANGUAGES.map((value) => ({
              value,
              label: t(`platform.site.languages.${value}`),
            }))}
          />
          <div
            key={language}
            dir={language === 'ar' ? 'rtl' : 'ltr'}
            className="grid items-start gap-4 sm:grid-cols-2"
          >
            {WORDING.map((name) => {
              const field = `${language}.${name}` as const
              const label = t(`platform.plans.text.${name}`)
              if (!LONG.has(name)) return input(field, label, { ltr: name === 'ctaTo' })
              const id = `plan-${language}-${name}`
              return (
                <FormField
                  key={field}
                  id={id}
                  label={label}
                  error={message(field)}
                  className="sm:col-span-2"
                  hint={name === 'highlights' ? t('platform.plans.highlightsHint') : undefined}
                >
                  <Textarea id={id} rows={name === 'blurb' ? 2 : 5} {...register(field)} />
                </FormField>
              )
            })}
          </div>
        </fieldset>
      </form>
    </Modal>
  )
}
