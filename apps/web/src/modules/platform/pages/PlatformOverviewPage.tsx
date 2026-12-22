import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { AsyncContent, PageHeader, StatCard } from '@/shared/components/molecules'
import {
  HealthPanel,
  PlatformUsagePanel,
  RecentOrganizationsPanel,
  RevenuePanel,
  SignupsPanel,
} from '../components/OverviewPanels'
import { usePlatformOverview } from '../hooks/usePlatformOverview'

const TileLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="rounded-24 focus-visible:shadow-glow-sm focus-visible:outline-none">
    {children}
  </Link>
)

/** Platform admin → the whole platform in numbers; the tiles open the matching lists. */
export function PlatformOverviewPage() {
  const { t, i18n } = useTranslation()
  const overview = usePlatformOverview()
  const { data } = overview
  const number = new Intl.NumberFormat(i18n.language)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('platform.nav.overview')} subtitle={t('platform.overview.subtitle')} />
      <AsyncContent
        isPending={overview.isPending}
        // A failed background refresh keeps the numbers on screen.
        isError={overview.isError && !data}
        onRetry={() => void overview.refetch()}
        loadingLabel={t('platform.overview.loading')}
        skeleton="dashboard"
        errorMessage={overview.error?.message ?? t('platform.overview.loadFailed')}
      >
        {data && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {(['pending', 'active', 'suspended'] as const).map((status) => (
                <TileLink key={status} to={`${paths.platform.organizations}?status=${status}`}>
                  <StatCard
                    label={t(`platform.overview.tiles.${status}`)}
                    value={number.format(data.organizations[status])}
                    tone={
                      status === 'pending' && data.organizations.pending ? 'warning' : 'default'
                    }
                  />
                </TileLink>
              ))}
              <TileLink to={paths.platform.messages}>
                <StatCard
                  label={t('platform.overview.tiles.messages')}
                  value={number.format(data.inbox.unhandled_messages)}
                  tone={data.inbox.unhandled_messages ? 'warning' : 'default'}
                />
              </TileLink>
            </div>
            <div className="grid items-start gap-6 lg:grid-cols-2">
              <SignupsPanel signups={data.signups} />
              <RecentOrganizationsPanel organizations={data.recent_organizations} />
              <RevenuePanel revenue={data.revenue} subscriptions={data.subscriptions} />
              <PlatformUsagePanel usage={data.usage} />
              <HealthPanel health={data.health} />
            </div>
          </>
        )}
      </AsyncContent>
    </div>
  )
}
