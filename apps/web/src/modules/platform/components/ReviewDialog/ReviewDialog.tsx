import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog, ReasonField } from '@/shared/components/molecules'
import type { PlatformOrganization } from '../../api/platform.api'
import {
  needsReason,
  useReviewOrganization,
  type ReviewDecision,
} from '../../hooks/useOrganizations'

export interface ReviewDialogProps {
  decision: ReviewDecision
  organization: PlatformOrganization
  onClose: () => void
}

/** Confirm a decision about a company, with a reason when it goes against it. Mount per review. */
export function ReviewDialog({ decision, organization, onClose }: ReviewDialogProps) {
  const { t } = useTranslation()
  const review = useReviewOrganization()
  const [reason, setReason] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const reasonMissing = needsReason(decision) && !reason.trim()

  const onConfirm = () => {
    setSubmitted(true)
    if (reasonMissing) return
    review.mutate({ decision, organization, reason: reason.trim() }, { onSuccess: onClose })
  }

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      closeOnConfirm={false}
      pending={review.isPending}
      error={review.error?.message}
      tone={needsReason(decision) ? 'danger' : 'default'}
      title={t(`platform.${decision}.title`, { name: organization.name })}
      description={t(`platform.${decision}.description`)}
      confirmLabel={t(`platform.${decision}.action`)}
      onConfirm={onConfirm}
    >
      {needsReason(decision) && (
        <ReasonField
          id={`${decision}-reason`}
          label={t('platform.reason')}
          value={reason}
          onChange={setReason}
          disabled={review.isPending}
          error={submitted && reasonMissing ? t(`platform.${decision}.reasonRequired`) : undefined}
        />
      )}
    </ConfirmDialog>
  )
}
