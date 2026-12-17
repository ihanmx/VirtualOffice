import type { ReactNode } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { SwitchRow } from '@/shared/components/molecules'
import type { PreferencesForm } from '../../schema/preferences.schema'

type SwitchKey = {
  [K in keyof PreferencesForm]: PreferencesForm[K] extends boolean ? K : never
}[keyof PreferencesForm]

export interface PreferenceSwitchProps {
  name: SwitchKey
  label: ReactNode
  description?: ReactNode
  className?: string
}

/** A SwitchRow bound to one on/off field of the preferences form (needs a FormProvider). */
export function PreferenceSwitch({ name, label, description, className }: PreferenceSwitchProps) {
  const { control } = useFormContext<PreferencesForm>()
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <SwitchRow
          id={`pref-${name}`}
          label={label}
          description={description}
          checked={field.value}
          onCheckedChange={field.onChange}
          className={className}
        />
      )}
    />
  )
}
