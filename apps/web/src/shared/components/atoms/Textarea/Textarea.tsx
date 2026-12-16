import type { ComponentProps } from 'react'
import { cn } from '@/shared/utils/cn'
import { fieldBaseClass } from '../Input'

export type TextareaProps = ComponentProps<'textarea'>

/** Multi-line field with the same look as Input. */
export function Textarea({ className, rows = 6, ...props }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      className={cn(fieldBaseClass, 'h-auto resize-y py-3', className)}
      {...props}
    />
  )
}
