import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'
import { Label } from '@/shared/components/atoms'

export interface FormFieldProps {
  /** id of the control; the message gets `${id}-message` (see fieldAria). */
  id: string
  label: ReactNode
  error?: string
  hint?: string
  className?: string
  children: ReactNode
}

export function FormField({ id, label, error, hint, className, children }: FormFieldProps) {
  const message = error ?? hint
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {message && (
        <p
          id={`${id}-message`}
          className={cn('text-body-4', error ? 'text-fg-error' : 'text-fg-muted')}
          role={error ? 'alert' : undefined}
        >
          {message}
        </p>
      )}
    </div>
  )
}
