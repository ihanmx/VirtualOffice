import { useTranslation } from 'react-i18next'
import { ReasonDialog } from '@/shared/components/molecules'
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
  const against = needsReason(decision)

  return (
    <ReasonDialog
      id={`${decision}-reason`}
      onClose={onClose}
      pending={review.isPending}
      error={review.error?.message}
      tone={against ? 'danger' : 'default'}
      title={t(`platform.${decision}.title`, { name: organization.name })}
      description={t(`platform.${decision}.description`)}
      confirmLabel={t(`platform.${decision}.action`)}
      reasonLabel={against ? t('platform.reason') : undefined}
      requiredMessage={against ? t(`platform.${decision}.reasonRequired`) : undefined}
      onConfirm={(reason) =>
        review.mutate({ decision, organization, reason }, { onSuccess: onClose })
      }
    />
  )
}
