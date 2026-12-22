import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { Alert } from '../Alert'
import { Modal } from '../Modal'

export interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  confirmLabel: string
  /** Defaults to "Cancel". */
  cancelLabel?: string
  /** `danger` for destructive actions (revoke, delete). */
  tone?: 'default' | 'danger'
  onConfirm: () => void
  /** `false` keeps the dialog open until you close it (e.g. after the request succeeds). */
  closeOnConfirm?: boolean
  /** The action is running: spinner, and the dialog can't be closed or confirmed again. */
  pending?: boolean
  /** Why the action failed. */
  error?: string
  /** Extra content, e.g. a reason field. */
  children?: ReactNode
}

/** Yes/no confirmation before an action (Modal + two buttons), with optional progress and error. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = 'default',
  onConfirm,
  closeOnConfirm = true,
  pending = false,
  error,
  children,
}: ConfirmDialogProps) {
  const { t } = useTranslation()
  return (
    <Modal
      open={open}
      onOpenChange={(next) => !pending && onOpenChange(next)}
      title={title}
      description={description}
      className="max-w-120"
      footer={
        <>
          <Button
            variant="neutral"
            size="md"
            className="border-line-strong px-4"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel ?? t('common.cancel')}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'gradient'}
            size="md"
            className="px-4"
            loading={pending}
            onClick={() => {
              onConfirm()
              if (closeOnConfirm) onOpenChange(false)
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {(children || error) && (
        <div className="flex flex-col gap-4">
          {children}
          {error && <Alert tone="error">{error}</Alert>}
        </div>
      )}
    </Modal>
  )
}
