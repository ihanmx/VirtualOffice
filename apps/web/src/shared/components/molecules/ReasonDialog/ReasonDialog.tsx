import { useState } from 'react'
import { ConfirmDialog, type ConfirmDialogProps } from '../ConfirmDialog'
import { ReasonField } from '../ReasonField'

export interface ReasonDialogProps extends Pick<
  ConfirmDialogProps,
  'title' | 'description' | 'confirmLabel' | 'tone' | 'pending' | 'error'
> {
  /** Id of the reason field. */
  id: string
  /** Label of the reason; without it no reason is asked. */
  reasonLabel?: string
  /** Makes the reason required: shown when confirming without one. */
  requiredMessage?: string
  onConfirm: (reason: string) => void
  onClose: () => void
}

/**
 * A decision with a written reason. It stays open while saving and if saving fails, keeping what
 * was typed; close it from `onSuccess`. Mount it for one decision at a time.
 */
export function ReasonDialog({
  id,
  reasonLabel,
  requiredMessage,
  onConfirm,
  onClose,
  ...dialog
}: ReasonDialogProps) {
  const [reason, setReason] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const missing = !!requiredMessage && !reason.trim()

  return (
    <ConfirmDialog
      {...dialog}
      open
      onOpenChange={(open) => !open && onClose()}
      closeOnConfirm={false}
      onConfirm={() => {
        setSubmitted(true)
        if (!missing) onConfirm(reason.trim())
      }}
    >
      {reasonLabel && (
        <ReasonField
          id={id}
          label={reasonLabel}
          value={reason}
          onChange={setReason}
          disabled={dialog.pending}
          error={submitted && missing ? requiredMessage : undefined}
        />
      )}
    </ConfirmDialog>
  )
}
