import { Minus, Plus } from 'lucide-react'
import { cn } from '@/shared/utils/cn'

export interface NumberStepperProps {
  id?: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  decreaseLabel: string
  increaseLabel: string
  className?: string
}

/** − value + field (participant cap, grace period…). Clamped to min/max. */
export function NumberStepper({
  id,
  value,
  onChange,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
  step = 1,
  decreaseLabel,
  increaseLabel,
  className,
}: NumberStepperProps) {
  const set = (next: number) => onChange(Math.min(max, Math.max(min, next)))
  const button =
    'cursor-pointer rounded-8 p-1 text-fg-slate hover:text-fg-default disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div
      className={cn(
        'flex h-12 items-center justify-center gap-6 rounded-12 border border-line-strong bg-surface',
        className,
      )}
    >
      <button
        type="button"
        aria-label={decreaseLabel}
        disabled={value <= min}
        onClick={() => set(value - step)}
        className={button}
      >
        <Minus aria-hidden="true" className="size-5" />
      </button>
      <output id={id} aria-live="polite" className="min-w-8 text-center text-body-3">
        {value}
      </output>
      <button
        type="button"
        aria-label={increaseLabel}
        disabled={value >= max}
        onClick={() => set(value + step)}
        className={button}
      >
        <Plus aria-hidden="true" className="size-5" />
      </button>
    </div>
  )
}
