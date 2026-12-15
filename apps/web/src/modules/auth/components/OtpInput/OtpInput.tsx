import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react'
import { cn } from '@/shared/utils/cn'

export type OtpStatus = 'default' | 'success' | 'error'

export interface OtpInputProps {
  value: string
  onChange: (value: string) => void
  length?: number
  status?: OtpStatus
  disabled?: boolean
  autoFocus?: boolean
  /** Accessible name for the group, e.g. "Verification code". */
  label?: string
  describedBy?: string
}

/**
 * One-time code boxes — source: Components board + reset-password screens.
 * States: empty, active (focused), filled, success (green), error (red).
 */
export function OtpInput({
  value,
  onChange,
  length = 4,
  status = 'default',
  disabled = false,
  autoFocus = false,
  label = 'Verification code',
  describedBy,
}: OtpInputProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([])
  const digits = Array.from({ length }, (_, index) => value[index] ?? '')

  const focusBox = (index: number) => {
    const clamped = Math.max(0, Math.min(length - 1, index))
    refs.current[clamped]?.focus()
    refs.current[clamped]?.select()
  }

  const setDigit = (index: number, digit: string) => {
    const next = digits.slice()
    next[index] = digit
    onChange(next.join('').slice(0, length))
  }

  const handleInput = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1)
    if (!digit) return
    setDigit(index, digit)
    if (index < length - 1) focusBox(index + 1)
  }

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      event.preventDefault()
      if (digits[index]) setDigit(index, '')
      else if (index > 0) {
        setDigit(index - 1, '')
        focusBox(index - 1)
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusBox(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusBox(index + 1)
    }
  }

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    event.preventDefault()
    onChange(pasted)
    focusBox(pasted.length)
  }

  return (
    <div
      role="group"
      aria-label={label}
      aria-describedby={describedBy}
      className="flex gap-3 sm:gap-6"
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            refs.current[index] = element
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          value={digit}
          disabled={disabled}
          autoFocus={autoFocus && index === 0}
          aria-label={`Digit ${index + 1} of ${length}`}
          aria-invalid={status === 'error' || undefined}
          onChange={(event) => handleInput(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.target.select()}
          className={cn(
            'size-14 rounded-8 border text-center text-h5 font-semibold transition-colors sm:size-16',
            'focus:outline-none disabled:cursor-not-allowed',
            status === 'success' && 'border-success bg-success-subtle text-fg-success',
            status === 'error' && 'border-error bg-error-subtle text-fg-error',
            status === 'default' &&
              (digit
                ? 'border-action-primary/60 bg-surface-primary text-fg-default'
                : 'border-line-strong bg-surface text-fg-default'),
            status === 'default' &&
              'focus:border-line-focused focus:ring-1 focus:ring-line-focused',
          )}
        />
      ))}
    </div>
  )
}
