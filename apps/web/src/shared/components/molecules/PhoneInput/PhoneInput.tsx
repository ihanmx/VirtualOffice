import { AE, BH, EG, JO, KW, OM, QA, SA, type FlagComponent } from 'country-flag-icons/react/3x2'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils/cn'
import { findPhoneCountry, PHONE_COUNTRIES, readPhoneInput } from '@/shared/utils/phone'
import { Input, Select } from '@/shared/components/atoms'

/** Only the flags of supported countries are bundled (keep in sync with PHONE_COUNTRIES). */
const FLAGS: Record<string, FlagComponent> = {
  AE,
  BH,
  EG,
  JO,
  KW,
  OM,
  QA,
  SA,
}

export interface PhoneInputProps extends Omit<
  ComponentProps<'input'>,
  'type' | 'value' | 'onChange'
> {
  country: string
  onCountryChange: (country: string) => void
  value: string
  onChange: (value: string) => void
}

/**
 * Country code selector + national number — source: Components board ("Phone number").
 * The country picker is the shared Radix Select (keyboard, typeahead, RTL).
 * A country code typed, pasted or autofilled with the number ("+966…") selects its country.
 */
export function PhoneInput({
  id,
  country,
  onCountryChange,
  value,
  onChange,
  disabled,
  className,
  ...props
}: PhoneInputProps) {
  const { t } = useTranslation()
  const selected = findPhoneCountry(country)
  const Flag = FLAGS[selected.code]

  const onNumberChange = (raw: string) => {
    const next = readPhoneInput(raw, selected.code)
    // Country first: the number is validated against it.
    if (next.country !== selected.code) onCountryChange(next.country)
    onChange(next.phone)
  }

  return (
    <div className={cn('flex gap-2', className)}>
      <Select
        aria-label={t('common.countryCode')}
        value={selected.code}
        onValueChange={onCountryChange}
        disabled={disabled}
        className="w-auto min-w-27 shrink-0 px-3"
        triggerContent={
          <span className="flex items-center gap-1.5">
            <span className="text-body-2 text-fg-default">{selected.dialCode}</span>
            {Flag && <Flag aria-hidden="true" className="h-4 w-6 shrink-0" />}
          </span>
        }
        options={PHONE_COUNTRIES.map((option) => {
          const OptionFlag = FLAGS[option.code]
          return {
            value: option.code,
            label: (
              <span className="flex items-center gap-2">
                {OptionFlag && <OptionFlag aria-hidden="true" className="h-3 w-4.5" />}
                {option.name} <span dir="ltr">({option.dialCode})</span>
              </span>
            ),
          }
        })}
      />
      <Input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder={selected.placeholder}
        value={value}
        onChange={(event) => onNumberChange(event.target.value)}
        disabled={disabled}
        className="text-body-2"
        {...props}
      />
    </div>
  )
}
