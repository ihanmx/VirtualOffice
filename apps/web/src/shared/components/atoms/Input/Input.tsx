import type { ComponentProps } from 'react'
import { cn } from '@/shared/utils/cn'
import { fieldBaseClass } from './input.styles'

export type InputProps = ComponentProps<'input'>

export function Input({ className, type = 'text', ...props }: InputProps) {
  return <input type={type} className={cn(fieldBaseClass, className)} {...props} />
}
