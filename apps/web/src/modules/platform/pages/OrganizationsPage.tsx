import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { Button } from '@/shared/components/atoms'
import { AsyncContent, EmptyPanel, PageHeader } from '@/shared/components/molecules'
import {
  ORGANIZATION_STATUSES,
  type OrganizationStatus,
  type PlatformOrganization,
} from '../api/platform.api'
import { CreateOrganizationDialog } from '../components/CreateOrganizationDialog'
import { OrganizationCard } from '../components/OrganizationCard'
import { ReviewDialog } from '../components/ReviewDialog'
import { StatusFilter } from '../components/StatusFilter'
import { useOrganizations, type ReviewDecision } from '../hooks/useOrganizations'

/**
 * Platform admin → companies by status (kept in the address, so Back and links work); decisions
 * about them are made here, and new ones can be added.
 */
export function OrganizationsPage() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const status = ORGANIZATION_STATUSES.find((value) => value === params.get('status')) ?? 'pending'
  const setStatus = (next: OrganizationStatus) => setParams({ status: next }, { replace: true })
  const [creating, setCreating] = useState(false)
  const [review, setReview] = useState<{
    decision: ReviewDecision
    organization: PlatformOrganization
  } | null>(null)
  const list = useOrganizations(status)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('platform.organizations')}
        subtitle={t('platform.subtitle')}
        actions={
          <Button size="md" className="px-4" onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" />
            {t('platform.create.open')}
          </Button>
        }
      />
      <StatusFilter
        statuses={ORGANIZATION_STATUSES}
        value={status}
        onChange={setStatus}
        labelOf={(value) => t(`platform.status.${value}`)}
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
          <EmptyPanel>{t(`platform.empty.${status}`)}</EmptyPanel>
        )}
      </AsyncContent>

      {review && <ReviewDialog {...review} onClose={() => setReview(null)} />}
      {creating && (
        <CreateOrganizationDialog
          onClose={() => setCreating(false)}
          onCreated={(organization) => {
            setCreating(false)
            // Show the list the new company is in.
            setStatus(organization.status)
          }}
        />
      )}
    </div>
  )
}
