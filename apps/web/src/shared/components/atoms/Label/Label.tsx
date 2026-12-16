import { Label as RadixLabel } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/shared/utils/cn'

export type LabelProps = ComponentProps<typeof RadixLabel.Root>

/** Form label (Radix Label) — Label-2 / Semi Bold. */
export function Label({ className, ...props }: LabelProps) {
  return (
    <RadixLabel.Root
      className={cn('text-label-2 font-semibold text-fg-default', className)}
      {...props}
    />
  )
}
