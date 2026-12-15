import type { ComponentProps } from 'react'
import { cn } from '@/shared/utils/cn'
import { Spinner } from '../Spinner'
import { buttonVariants, type ButtonVariantProps } from './Button.variants'

export interface ButtonProps extends ComponentProps<'button'>, ButtonVariantProps {
  /** Shows a spinner, disables the button and sets aria-busy. */
  loading?: boolean
}

export function Button({
  className,
  variant,
  size,
  iconOnly,
  fullWidth,
  loading = false,
  disabled,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size, iconOnly, fullWidth }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  )
}
