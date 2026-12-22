import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Textarea } from '@/shared/components/atoms'
import { ConfirmDialog, FormField } from '@/shared/components/molecules'
import type { PlatformOrganization } from '../../api/platform.api'
import { useReviewOrganization, type ReviewDecision } from '../../hooks/useOrganizations'

const REASON_MAX = 500

export interface ReviewDialogProps {
  decision: ReviewDecision
  organization: PlatformOrganization
  onClose: () => void
}

/** Confirm an approval, or a rejection with its reason. Mount per review. */
export function ReviewDialog({ decision, organization, onClose }: ReviewDialogProps) {
  const { t } = useTranslation()
  const review = useReviewOrganization()
  const [reason, setReason] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const rejecting = decision === 'reject'
  const reasonError =
    submitted && rejecting && !reason.trim() ? t('platform.reject.reasonRequired') : undefined

  const onConfirm = () => {
    setSubmitted(true)
    if (rejecting && !reason.trim()) return
    review.mutate({ decision, organization, reason: reason.trim() }, { onSuccess: onClose })
  }

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      closeOnConfirm={false}
      pending={review.isPending}
      error={review.error?.message}
      tone={rejecting ? 'danger' : 'default'}
      title={t(`platform.${decision}.title`, { name: organization.name })}
      description={t(`platform.${decision}.description`)}
      confirmLabel={t(`platform.${decision}.action`)}
      onConfirm={onConfirm}
    >
      {rejecting && (
        <FormField
          id="reject-reason"
          label={t('platform.reject.reason')}
          error={reasonError}
          hint={t('platform.reject.reasonHint', { count: REASON_MAX - reason.length })}
        >
          <Textarea
            id="reject-reason"
            rows={4}
            maxLength={REASON_MAX}
            value={reason}
            disabled={review.isPending}
            aria-invalid={!!reasonError}
            aria-describedby="reject-reason-message"
            onChange={(event) => setReason(event.target.value)}
          />
        </FormField>
      )}
    </ConfirmDialog>
  )
}
