import { ToggleGroup } from 'radix-ui'
import { cn } from '@/shared/utils/cn'

export interface SegmentedOption<T extends string> {
  value: T
  label: string
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[]
  /** undefined = nothing selected (e.g. a custom date was picked). */
  value: T | undefined
  onChange: (value: T) => void
  /** Accessible name of the group, e.g. "Team". */
  label: string
  /** `surface` = white track (team filter), `muted` = gray track (Today / Yesterday). */
  variant?: 'surface' | 'muted'
  /** `primary` = lavender pill (dashboard), `gradient` = brand gradient pill (pricing billing). */
  selectedStyle?: 'primary' | 'gradient'
  className?: string
  itemClassName?: string
}

/** Single-choice pill group — Radix ToggleGroup (arrow keys, roving focus, a11y). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  variant = 'surface',
  selectedStyle = 'primary',
  className,
  itemClassName,
}: SegmentedControlProps<T>) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value ?? ''}
      // Radix sends '' when the active item is clicked again; keep one option selected.
      onValueChange={(next) => next && onChange(next as T)}
      className={cn(
        'flex flex-wrap gap-1 rounded-8 p-1',
        variant === 'surface' ? 'bg-surface' : 'bg-background',
        className,
      )}
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          className={cn(
            'flex-1 cursor-pointer rounded-8 border border-transparent px-5 py-1 text-body-1 whitespace-nowrap text-fg-slate transition-colors hover:text-fg-default',
            selectedStyle === 'primary'
              ? 'data-[state=on]:border-fg-primary/40 data-[state=on]:bg-surface-primary data-[state=on]:text-fg-primary'
              : 'data-[state=on]:bg-brand-gradient data-[state=on]:text-fg-inverse',
            itemClassName,
          )}
        >
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}
