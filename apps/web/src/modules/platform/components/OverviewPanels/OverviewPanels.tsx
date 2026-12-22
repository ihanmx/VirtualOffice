import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { generatePath } from 'react-router'
import { paths } from '@/app/router/paths'
import { TextLink } from '@/shared/components/atoms'
import { BarChart, Panel, StatusBadge } from '@/shared/components/molecules'
import { formatBytes } from '@/shared/utils/bytes'
import { formatMoney } from '@/shared/utils/money'
import type { PlatformOverview } from '../../api/overview.api'
import { humanize } from '../../utils/labels'
import { DetailRow } from '../Detail'
import { OrganizationStatusBadge } from '../OrganizationStatusBadge'

const Empty = ({ children }: { children: ReactNode }) => (
  <p className="py-6 text-body-3 text-fg-slate">{children}</p>
)

/** New companies per week. */
export function SignupsPanel({ signups }: { signups: PlatformOverview['signups'] }) {
  const { t, i18n } = useTranslation()
  const day = new Intl.DateTimeFormat(i18n.language, { month: 'short', day: 'numeric' })
  return (
    <Panel title={t('platform.overview.signups')} subtitle={t('platform.overview.signupsHint')}>
      {signups.length ? (
        <BarChart
          showXAxis
          xKey="week"
          data={signups.map(({ week, total }) => ({
            // Noon: the date stays the same in every time zone.
            week: day.format(new Date(`${week.slice(0, 10)}T12:00:00`)),
            total,
          }))}
          series={[
            {
              key: 'total',
              label: t('platform.organizations'),
              color: 'var(--vo-brand-gradient-to)',
            },
          ]}
        />
      ) : (
        <Empty>{t('platform.overview.noSignups')}</Empty>
      )}
    </Panel>
  )
}

/** The companies that joined last. */
export function RecentOrganizationsPanel({
  organizations,
}: {
  organizations: PlatformOverview['recent_organizations']
}) {
  const { t } = useTranslation()
  return (
    <Panel
      title={t('platform.overview.recent')}
      action={
        <TextLink to={paths.platform.organizations}>{t('platform.overview.seeAll')}</TextLink>
      }
    >
      {organizations.length ? (
        <ul>
          {organizations.map(({ id, name, status }) => (
            <li
              key={id}
              className="flex items-center justify-between gap-4 border-b border-line-subtle py-3 last:border-b-0"
            >
              <TextLink
                to={generatePath(paths.platform.organization, { organizationId: id })}
                className="min-w-0 break-words"
              >
                {name}
              </TextLink>
              <OrganizationStatusBadge status={status} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{t('platform.empty.active')}</Empty>
      )}
    </Panel>
  )
}

/** Money of the last 30 days and the plans companies are on. */
export function RevenuePanel({
  revenue,
  subscriptions,
}: Pick<PlatformOverview, 'revenue' | 'subscriptions'>) {
  const { t, i18n } = useTranslation()
  const number = new Intl.NumberFormat(i18n.language)
  return (
    <Panel title={t('platform.overview.revenue')}>
      <dl>
        <DetailRow label={t('platform.overview.last30Days')}>
          {formatMoney(revenue.last_30_days / 100, revenue.currency, i18n.language)}
        </DetailRow>
        <DetailRow label={t('platform.overview.paidInvoices')}>
          {number.format(revenue.paid_invoices_30_days)}
        </DetailRow>
        <DetailRow label={t('platform.overview.openInvoices')}>
          {number.format(revenue.open_invoices)}
        </DetailRow>
        {subscriptions.map(({ plan, status, total }) => (
          <DetailRow
            key={`${plan}-${status}`}
            label={t('platform.overview.subscription', {
              plan: humanize(plan),
              status: t(`platform.subscriptionStatus.${status}`, {
                defaultValue: humanize(status),
              }),
            })}
          >
            {number.format(total)}
          </DetailRow>
        ))}
      </dl>
    </Panel>
  )
}

const USAGE = ['users', 'active_members', 'workspaces', 'rooms', 'recordings'] as const

/** How much of everything exists on the platform. */
export function PlatformUsagePanel({ usage }: { usage: PlatformOverview['usage'] }) {
  const { t, i18n } = useTranslation()
  const number = new Intl.NumberFormat(i18n.language)
  return (
    <Panel title={t('platform.overview.usage')}>
      <dl>
        {USAGE.map((key) => (
          <DetailRow key={key} label={t(`platform.overview.usageOf.${key}`)}>
            {number.format(usage[key])}
          </DetailRow>
        ))}
        <DetailRow label={t('platform.overview.usageOf.storage')}>
          {formatBytes(usage.storage_bytes, i18n.language)}
        </DetailRow>
      </dl>
    </Panel>
  )
}

/** Problems that make this number more than a number. */
const PROBLEMS = [
  'failed_jobs_24h',
  'recording_uploads_failed',
  'drive_connections_needing_attention',
] as const

/** Whether the system works: services, waiting jobs and failures. */
export function HealthPanel({ health }: { health: PlatformOverview['health'] }) {
  const { t, i18n } = useTranslation()
  const number = new Intl.NumberFormat(i18n.language)
  return (
    <Panel title={t('platform.overview.health')}>
      <dl>
        {(['database', 'cache'] as const).map((key) => (
          <DetailRow key={key} label={t(`platform.overview.healthOf.${key}`)}>
            <StatusBadge tone={health[key] ? 'success' : 'error'}>
              {t(health[key] ? 'platform.overview.working' : 'platform.overview.down')}
            </StatusBadge>
          </DetailRow>
        ))}
        <DetailRow label={t('platform.overview.healthOf.queue_backlog')}>
          {number.format(health.queue_backlog)}
        </DetailRow>
        {PROBLEMS.map((key) => (
          <DetailRow key={key} label={t(`platform.overview.healthOf.${key}`)}>
            <StatusBadge tone={health[key] ? 'warning' : 'success'}>
              {number.format(health[key])}
            </StatusBadge>
          </DetailRow>
        ))}
      </dl>
    </Panel>
  )
}
