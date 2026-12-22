import { useTranslation } from 'react-i18next'
import { Textarea } from '../../atoms'
import { FormField } from '../FormField'

/** The API's limit for every reason. */
export const REASON_MAX = 500

export interface ReasonFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  disabled?: boolean
}

/** A written reason with the characters left (reject, suspend, support access). */
export function ReasonField({ id, label, value, onChange, error, disabled }: ReasonFieldProps) {
  const { t } = useTranslation()
  return (
    <FormField
      id={id}
      label={label}
      error={error}
      hint={t('common.charactersLeft', { count: REASON_MAX - value.length })}
    >
      <Textarea
        id={id}
        rows={4}
        maxLength={REASON_MAX}
        value={value}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={`${id}-message`}
        onChange={(event) => onChange(event.target.value)}
      />
    </FormField>
  )
}
