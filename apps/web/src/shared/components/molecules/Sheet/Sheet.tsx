import { Dialog } from 'radix-ui'
import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Screen-reader title of the panel. */
  title: string
  /** `start` = slides from the reading-start side (left in LTR), `top` = drops below the top. */
  side?: 'start' | 'top'
  children: ReactNode
  className?: string
}

/** Slide-in panel on Radix Dialog: focus trap, Esc to close, scroll lock, overlay click. */
export function Sheet({
  open,
  onOpenChange,
  title,
  side = 'start',
  children,
  className,
}: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-fg-default/40" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            'fixed z-50 bg-surface shadow-xl focus:outline-none',
            side === 'start' ? 'inset-y-0 start-0 h-full w-fit' : 'inset-x-0 top-0',
            className,
          )}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
