import { AE, BH, EG, JO, KW, OM, QA, SA, type FlagComponent } from 'country-flag-icons/react/3x2'
import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/shared/utils/cn'
import { findPhoneCountry, PHONE_COUNTRIES } from '@/shared/utils/phone'
import { fieldBaseClass, Input } from '@/shared/components/atoms'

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
 * The country picker is a native <select> laid over the visual chip, so it stays accessible
 * and uses the platform picker on mobile.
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
  const selected = findPhoneCountry(country)
  const Flag = FLAGS[selected.code]

  return (
    <div className={cn('flex gap-2', className)}>
      <div
        className={cn(
          fieldBaseClass,
          'relative flex w-auto min-w-27 shrink-0 items-center gap-1.5 px-3',
          'focus-within:border-line-focused focus-within:ring-1 focus-within:ring-line-focused',
        )}
        data-disabled={disabled || undefined}
      >
        <span className="text-body-2 text-fg-default">{selected.dialCode}</span>
        {Flag && <Flag aria-hidden="true" className="h-4 w-6 shrink-0" />}
        <ChevronDown aria-hidden="true" className="ms-auto size-5 shrink-0 text-fg-muted" />
        <select
          aria-label="Country code"
          value={selected.code}
          disabled={disabled}
          onChange={(event) => onCountryChange(event.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
        >
          {PHONE_COUNTRIES.map((option) => (
            <option key={option.code} value={option.code}>
              {option.name} ({option.dialCode})
            </option>
          ))}
        </select>
      </div>
      <Input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder={selected.placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/[^\d ]/g, ''))}
        disabled={disabled}
        className="text-body-2"
        {...props}
      />
    </div>
  )
}
