import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AsyncContent, PageHeader, SegmentedControl } from '@/shared/components/molecules'
import {
  ORGANIZATION_STATUSES,
  type OrganizationStatus,
  type PlatformOrganization,
} from '../api/platform.api'
import { OrganizationCard } from '../components/OrganizationCard'
import { ReviewDialog } from '../components/ReviewDialog'
import { useOrganizations, type ReviewDecision } from '../hooks/useOrganizations'

/** Platform admin → companies by status; new registrations are approved or rejected here. */
export function OrganizationsPage() {
  const { t } = useTranslation()
  const [status, setStatus] = useState<OrganizationStatus>('pending')
  const [review, setReview] = useState<{
    decision: ReviewDecision
    organization: PlatformOrganization
  } | null>(null)
  const list = useOrganizations(status)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('platform.organizations')} subtitle={t('platform.subtitle')} />
      <SegmentedControl
        label={t('platform.filter')}
        value={status}
        onChange={setStatus}
        className="self-start border border-line-strong max-sm:w-full"
        itemClassName="px-3 py-1.5 text-body-3 sm:flex-none"
        options={ORGANIZATION_STATUSES.map((value) => ({
          value,
          label: t(`platform.status.${value}`),
        }))}
      />

      <AsyncContent
        isPending={list.isPending}
        // A failed background refresh keeps the list on screen.
        isError={list.isError && !list.data}
        onRetry={() => void list.refetch()}
        loadingLabel={t('platform.loading')}
        errorMessage={list.error?.message ?? t('platform.loadFailed')}
      >
        {list.data?.length ? (
          <ul aria-label={t('platform.organizations')} className="flex flex-col gap-4">
            {list.data.map((organization) => (
              <OrganizationCard
                key={organization.id}
                organization={organization}
                onReview={(decision, target) => setReview({ decision, organization: target })}
              />
            ))}
          </ul>
        ) : (
          <p className="rounded-24 bg-surface px-6 py-16 text-center text-body-2 text-fg-slate">
            {t(`platform.empty.${status}`)}
          </p>
        )}
      </AsyncContent>

      {review && <ReviewDialog {...review} onClose={() => setReview(null)} />}
    </div>
  )
}
