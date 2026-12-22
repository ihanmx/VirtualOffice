import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { PreferencesForm } from '@/shared/schema/preferences.schema'
import { Input } from '../../atoms'
import { FormField } from '../FormField'

type NumberKey = {
  [K in keyof PreferencesForm]: number extends PreferencesForm[K] ? K : never
}[keyof PreferencesForm]

export interface PreferenceNumberProps {
  name: NumberKey
  label: string
  hint?: string
  /** Unit shown inside the field, e.g. "%". */
  unit?: string
}

/** A number field of the preferences form (needs a FormProvider). Empty = `null`. */
export function PreferenceNumber({ name, label, hint, unit }: PreferenceNumberProps) {
  const { t } = useTranslation()
  const {
    register,
    formState: { errors },
  } = useFormContext<PreferencesForm>()
  const message = errors[name]?.message
  const id = `pref-${name}`

  return (
    <FormField id={id} label={label} hint={hint} error={message ? t(message) : undefined}>
      <div className="relative">
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          className={unit ? 'pe-16' : undefined}
          aria-invalid={!!message}
          aria-describedby={message || hint ? `${id}-message` : undefined}
          {...register(name, {
            setValueAs: (value: unknown) => (value === '' || value == null ? null : Number(value)),
          })}
        />
        {unit && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 end-4 flex items-center text-fg-slate"
          >
            {unit}
          </span>
        )}
      </div>
    </FormField>
  )
}
