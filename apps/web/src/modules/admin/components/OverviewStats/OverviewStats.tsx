import { useTranslation } from 'react-i18next'
import { StatCard } from '@/shared/components/molecules'
import { cn } from '@/shared/utils/cn'
import type { OverviewStats as Stats } from '../../types/admin.types'

function Trend({
  value,
  tone,
  suffix = '',
}: {
  value: number
  tone: 'success' | 'warning'
  suffix?: string
}) {
  return (
    <span
      className={cn(
        'flex items-center gap-1.5',
        tone === 'success' ? 'text-fg-success' : 'text-fg-warning',
      )}
    >
      <span aria-hidden="true">▲</span>
      {value}
      {suffix}
    </span>
  )
}

/** Today's KPIs: present now (highlighted), on time, late, absent, pending review. */
export function OverviewStats({ stats }: { stats: Stats }) {
  const { t } = useTranslation()

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <StatCard
        tone="highlight"
        className="sm:col-span-2"
        label={t('admin.overview.stats.present')}
        value={stats.present}
        footnote={t('admin.overview.stats.ofExpected', { count: stats.expected })}
      />
      <StatCard
        label={t('admin.overview.stats.onTime')}
        value={stats.onTime}
        footnote={<Trend value={stats.onTimeTrend} tone="success" suffix="%" />}
      />
      <StatCard
        tone="warning"
        label={t('admin.overview.stats.late')}
        value={stats.late}
        footnote={<Trend value={stats.lateTrend} tone="warning" />}
      />
      <StatCard
        tone="error"
        label={t('admin.overview.stats.absent')}
        value={stats.absent}
        footnote={t('admin.overview.stats.finalAfterWindow')}
      />
      <StatCard
        label={t('admin.overview.stats.pending')}
        value={stats.pending}
        footnote={t('admin.overview.stats.needsDecision')}
      />
    </div>
  )
}
