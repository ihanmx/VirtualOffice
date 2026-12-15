import { LoaderCircle } from 'lucide-react'
import { cn } from '@/shared/utils/cn'

const sizes = { sm: 'size-4', md: 'size-6', lg: 'size-10' } as const

export interface SpinnerProps {
  size?: keyof typeof sizes
  className?: string
  /** Accessible label. Omit when the spinner is decorative inside a labelled control. */
  label?: string
}

export function Spinner({ size = 'md', className, label }: SpinnerProps) {
  return (
    <LoaderCircle
      className={cn('animate-spin', sizes[size], className)}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}
