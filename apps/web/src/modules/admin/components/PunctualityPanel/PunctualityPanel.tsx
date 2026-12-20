import { useTranslation } from 'react-i18next'
import { ChartLegend, Panel, BarChart, type ChartSeries } from '@/shared/components/molecules'
import { usePunctuality } from '../../hooks/useOverview'

/** Stacked bars of on time / late / absent for the last 14 days. */
export function PunctualityPanel() {
  const { t } = useTranslation()
  const punctuality = usePunctuality()

  const series: ChartSeries[] = [
    {
      key: 'onTime',
      label: t('admin.overview.stats.onTime'),
      color: 'var(--vo-brand-gradient-to)',
    },
    { key: 'late', label: t('admin.overview.stats.late'), color: 'var(--vo-warning-hover)' },
    { key: 'absent', label: t('admin.overview.stats.absent'), color: 'var(--vo-error)' },
  ]
  const data = punctuality.map(([onTime, late, absent], index) => ({
    day: t('admin.overview.punctuality.day', { count: 14 - index }),
    onTime: onTime ?? 0,
    late: late ?? 0,
    absent: absent ?? 0,
  }))

  return (
    <Panel
      title={t('admin.overview.punctuality.title')}
      action={<ChartLegend series={series} />}
      className="h-full"
    >
      <BarChart percent data={data} series={series} xKey="day" className="mt-6" />
    </Panel>
  )
}
