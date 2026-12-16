import { cn } from '@/shared/utils/cn'

export interface SegmentedOption<T extends string> {
  value: T
  label: string
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Accessible name of the group, e.g. "Team". */
  label: string
  /** `surface` = white track (team filter), `muted` = gray track (Today / Yesterday). */
  variant?: 'surface' | 'muted'
  className?: string
}

/** Single-choice pill group (radio semantics). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  variant = 'surface',
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        'flex flex-wrap gap-1 rounded-8 p-1',
        variant === 'surface' ? 'bg-surface' : 'bg-background',
        className,
      )}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex-1 cursor-pointer rounded-8 border px-5 py-1 text-body-1 whitespace-nowrap transition-colors',
              selected
                ? 'border-fg-primary/40 bg-surface-primary text-fg-primary'
                : 'border-transparent text-fg-slate hover:text-fg-default',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
