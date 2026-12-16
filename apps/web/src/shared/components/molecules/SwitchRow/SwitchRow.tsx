import type { ReactNode } from 'react'
import { Switch } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'

export interface SwitchRowProps {
  id: string
  label: ReactNode
  /** Muted line under the label. */
  description?: ReactNode
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

/** Settings row: label (+ description) and an on/off switch, divided from the next row. */
export function SwitchRow({
  id,
  label,
  description,
  checked,
  onCheckedChange,
  disabled,
  className,
}: SwitchRowProps) {
  return (
    <li
      className={cn(
        'flex items-center justify-between gap-4 border-b border-line-subtle py-5',
        className,
      )}
    >
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-body-2 text-fg-default">{label}</span>
        {description && <span className="mt-1 block text-body-3 text-fg-slate">{description}</span>}
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
    </li>
  )
}
