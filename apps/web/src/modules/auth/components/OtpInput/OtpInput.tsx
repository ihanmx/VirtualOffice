import { OTPInput, REGEXP_ONLY_DIGITS } from 'input-otp'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils/cn'

export type OtpStatus = 'default' | 'success' | 'error'

export interface OtpInputProps {
  value: string
  onChange: (value: string) => void
  length?: number
  status?: OtpStatus
  disabled?: boolean
  autoFocus?: boolean
  /** Accessible name, e.g. "Verification code". */
  label?: string
  describedBy?: string
}

/**
 * One-time code boxes (input-otp: paste, SMS autofill, digits only) — source: reset-password screens.
 * States: empty, active (focused), filled, success (green), error (red).
 */
export function OtpInput({
  value,
  onChange,
  length = 4,
  status = 'default',
  disabled = false,
  autoFocus = false,
  label,
  describedBy,
}: OtpInputProps) {
  const { t } = useTranslation()
  return (
    <OTPInput
      value={value}
      onChange={onChange}
      maxLength={length}
      pattern={REGEXP_ONLY_DIGITS}
      inputMode="numeric"
      autoComplete="one-time-code"
      disabled={disabled}
      autoFocus={autoFocus}
      aria-label={label ?? t('auth.codeLabel')}
      aria-describedby={describedBy}
      aria-invalid={status === 'error' || undefined}
      containerClassName="flex w-full justify-center gap-2 sm:gap-6"
      render={({ slots }) =>
        slots.map((slot, index) => (
          <div
            key={index}
            className={cn(
              'relative flex aspect-square max-w-14 min-w-0 flex-1 items-center justify-center rounded-8 border text-h5 font-semibold transition-colors sm:max-w-16',
              status === 'success' && 'border-success bg-success-subtle text-fg-success',
              status === 'error' && 'border-error bg-error-subtle text-fg-error',
              status === 'default' &&
                (slot.char
                  ? 'border-action-primary/60 bg-surface-primary text-fg-default'
                  : 'border-line-strong bg-surface text-fg-default'),
              status === 'default' &&
                slot.isActive &&
                'border-line-focused ring-1 ring-line-focused',
            )}
          >
            {slot.char}
            {slot.hasFakeCaret && (
              <span aria-hidden="true" className="h-6 w-px animate-pulse bg-fg-default" />
            )}
          </div>
        ))
      }
    />
  )
}
