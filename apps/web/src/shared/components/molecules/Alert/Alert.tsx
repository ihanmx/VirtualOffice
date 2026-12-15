import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

const alertVariants = cva('rounded-8 px-4 py-3.5 text-body-3 font-medium', {
  variants: {
    tone: {
      info: 'bg-info-subtle text-info',
      success: 'bg-success-subtle text-success',
      warning: 'bg-warning-subtle text-warning',
      error: 'bg-error-subtle text-error',
    },
  },
  defaultVariants: { tone: 'info' },
})

export interface AlertProps extends VariantProps<typeof alertVariants> {
  children: ReactNode
  className?: string
}

/** Inline banner — source: sign-in screens (pending approval / rejected registration). */
export function Alert({ tone, children, className }: AlertProps) {
  const urgent = tone === 'error' || tone === 'warning'
  return (
    <div role={urgent ? 'alert' : 'status'} className={cn(alertVariants({ tone }), className)}>
      {children}
    </div>
  )
}
