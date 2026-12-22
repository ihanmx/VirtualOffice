import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import type { PlatformOrganization } from '../../api/platform.api'
import { DECISIONS, needsReason, type ReviewDecision } from '../../hooks/useOrganizations'

export interface OrganizationActionsProps {
  organization: PlatformOrganization
  onReview: (decision: ReviewDecision, organization: PlatformOrganization) => void
}

/** A button for each decision the company's status allows. */
export function OrganizationActions({ organization, onReview }: OrganizationActionsProps) {
  const { t } = useTranslation()
  return DECISIONS[organization.status].map((decision) => {
    const against = needsReason(decision)
    return (
      <Button
        key={decision}
        size="md"
        variant={against ? 'neutral' : 'gradient'}
        className={against ? 'border-error px-6 text-fg-error' : 'px-6'}
        aria-label={t(`platform.${decision}.label`, { name: organization.name })}
        onClick={() => onReview(decision, organization)}
      >
        {t(`platform.${decision}.action`)}
      </Button>
    )
  })
}
