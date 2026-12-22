import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button, TextLink } from '@/shared/components/atoms'
import { Alert, AsyncContent, PageHeader, Panel, UsagePanel } from '@/shared/components/molecules'
import { SupportAccessRequests } from '@/shared/components/organisms'
import { formatDate } from '@/shared/utils/dates'
import { toUsageMeters } from '@/shared/utils/usage'
import type { OrganizationDetail } from '../api/platform.api'
import { Detail } from '../components/Detail'
import { OrganizationActions } from '../components/OrganizationActions'
import { OrganizationStatusBadge } from '../components/OrganizationStatusBadge'
import { PhoneLink } from '../components/PhoneLink'
import { RequestAccessDialog } from '../components/RequestAccessDialog'
import { ReviewDialog } from '../components/ReviewDialog'
import { useOrganization, type ReviewDecision } from '../hooks/useOrganizations'
import { useSupportAccess, useSupportAccessActions } from '../hooks/useSupportAccess'
import { humanize } from '../utils/labels'

function OrganizationPanels({ organization }: { organization: OrganizationDetail }) {
  const { t, i18n } = useTranslation()
  const { subscription, usage, admins, members, rules } = organization
  const date = (iso: string | null | undefined) => iso && formatDate(iso, i18n.language)
  const number = new Intl.NumberFormat(i18n.language)
  const switches = Object.entries(rules ?? {}).filter(([, value]) => typeof value === 'boolean')

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Panel title={t('platform.details.company')}>
        <dl className="grid grid-cols-2 gap-5">
          <Detail label={t('platform.create.slug')}>{organization.slug}</Detail>
          <Detail label={t('platform.timezone')}>{organization.timezone}</Detail>
          <Detail label={t('platform.registered')}>{date(organization.created_at)}</Detail>
          <Detail label={t('auth.register.students')}>
            {organization.student_count && (
              <span dir="ltr">{organization.student_count.replace('-', '–')}</span>
            )}
          </Detail>
          <Detail label={t('platform.details.members')}>
            {Object.entries(members)
              .map(
                ([status, count]) =>
                  `${number.format(count)} ${t(`platform.memberStatus.${status}`, {
                    defaultValue: humanize(status),
                  })}`,
              )
              .join(' · ')}
          </Detail>
          <Detail label={t('platform.details.drive')}>
            {organization.drive
              ? t(`platform.driveStatus.${organization.drive}`, {
                  defaultValue: humanize(organization.drive),
                })
              : t('platform.details.noDrive')}
          </Detail>
        </dl>
      </Panel>

      <Panel title={t('platform.details.admins')}>
        {admins.length ? (
          <ul>
            {admins.map(({ name, phone }) => (
              <li
                key={`${name}-${phone}`}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-line-subtle py-3 text-body-3 text-fg-default last:border-b-0"
              >
                {name || '—'}
                {phone && <PhoneLink phone={phone} />}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-body-3 text-fg-slate">{t('platform.details.noAdmins')}</p>
        )}
      </Panel>

      <Panel title={t('platform.details.plan')}>
        {subscription ? (
          <dl className="grid grid-cols-2 gap-5">
            <Detail label={t('platform.details.plan')}>{humanize(subscription.plan)}</Detail>
            <Detail label={t('platform.filter')}>
              {t(`platform.subscriptionStatus.${subscription.status}`, {
                defaultValue: humanize(subscription.status),
              })}
            </Detail>
            <Detail label={t('admin.billing.meters.seats')}>
              {subscription.seats != null && number.format(subscription.seats)}
            </Detail>
            {subscription.trial_ends_at && (
              <Detail label={t('platform.details.trialEnds')}>
                {date(subscription.trial_ends_at)}
              </Detail>
            )}
            <Detail label={t('platform.details.periodEnds')}>
              {date(subscription.current_period_end)}
            </Detail>
          </dl>
        ) : (
          <p className="text-body-3 text-fg-slate">{t('platform.details.noPlan')}</p>
        )}
      </Panel>

      {usage && <UsagePanel meters={toUsageMeters(usage)} />}

      {switches.length > 0 && (
        <Panel title={t('platform.details.rules')}>
          <dl className="grid grid-cols-2 gap-5">
            {organization.min_attendance_percent != null && (
              <Detail label={t('preferences.minAttendance')}>
                {number.format(organization.min_attendance_percent)}%
              </Detail>
            )}
            {switches.map(([key, value]) => (
              <Detail key={key} label={t(`platform.rules.${key}`, { defaultValue: humanize(key) })}>
                {t(value ? 'platform.details.on' : 'platform.details.off')}
              </Detail>
            ))}
          </dl>
        </Panel>
      )}
    </div>
  )
}

/** Platform admin → one company: people, plan, usage and rules (counts only), and decisions. */
export function OrganizationPage() {
  const { t } = useTranslation()
  const { organizationId = '' } = useParams()
  const query = useOrganization(organizationId)
  const organization = query.data
  const supportAccess = useSupportAccess(organizationId)
  const { end } = useSupportAccessActions()
  const [decision, setDecision] = useState<ReviewDecision | null>(null)
  const [requesting, setRequesting] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <TextLink to={paths.platform.organizations} tone="muted" className="self-start">
        <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
        {t('platform.details.back')}
      </TextLink>

      <AsyncContent
        isPending={query.isPending}
        isError={query.isError && !organization}
        onRetry={() => void query.refetch()}
        loadingLabel={t('platform.details.loading')}
        skeleton="dashboard"
        errorMessage={query.error?.message ?? t('platform.details.loadFailed')}
      >
        {organization && (
          <>
            <PageHeader
              title={organization.name}
              subtitle={<OrganizationStatusBadge status={organization.status} />}
              actions={<OrganizationActions organization={organization} onReview={setDecision} />}
            />
            {organization.status === 'suspended' && (
              <Alert tone="warning">{t('platform.details.suspendedNote')}</Alert>
            )}
            {organization.status === 'rejected' && organization.rejection_reason && (
              <Alert tone="error">
                {t('platform.rejectedBecause', { reason: organization.rejection_reason })}
              </Alert>
            )}
            <OrganizationPanels organization={organization} />

            <section className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-h6 font-bold text-fg-default">{t('supportAccess.title')}</h3>
                {organization.status === 'active' && (
                  <Button
                    variant="neutral"
                    size="md"
                    className="border-line-strong px-4"
                    onClick={() => setRequesting(true)}
                  >
                    {t('supportAccess.request.open')}
                  </Button>
                )}
              </div>
              <SupportAccessRequests view="platform" list={supportAccess} decide={end} />
            </section>

            {decision && (
              <ReviewDialog
                decision={decision}
                organization={organization}
                onClose={() => setDecision(null)}
              />
            )}
            {requesting && (
              <RequestAccessDialog
                organizationId={organization.id}
                onClose={() => setRequesting(false)}
              />
            )}
          </>
        )}
      </AsyncContent>
    </div>
  )
}
