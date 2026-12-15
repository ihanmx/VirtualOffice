import type { ComponentProps } from 'react'
import { cn } from '@/shared/utils/cn'

export type LabelProps = ComponentProps<'label'>

/** Form label — Label-2 / Semi Bold. */
export function Label({ className, ...props }: LabelProps) {
  return (
    <label className={cn('text-label-2 font-semibold text-fg-default', className)} {...props} />
  )
}
