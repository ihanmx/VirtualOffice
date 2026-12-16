import { Dialog } from 'radix-ui'
import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children?: ReactNode
  /** Buttons row at the bottom (right-aligned). */
  footer?: ReactNode
  className?: string
}

/** Centered dialog (Radix Dialog): focus trap, Esc/overlay to close, scroll lock. */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-fg-default/40" />
        <Dialog.Content
          {...(description ? {} : { 'aria-describedby': undefined })}
          className={cn(
            'fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-160 -translate-1/2 overflow-y-auto rounded-24 bg-surface p-6 shadow-xl focus:outline-none',
            className,
          )}
        >
          <Dialog.Title className="text-h5 font-bold text-fg-default">{title}</Dialog.Title>
          {description && (
            <Dialog.Description className="mt-3 text-body-2 text-fg-slate">
              {description}
            </Dialog.Description>
          )}
          {children && <div className="mt-6">{children}</div>}
          {footer && <div className="mt-6 flex justify-end gap-3">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
