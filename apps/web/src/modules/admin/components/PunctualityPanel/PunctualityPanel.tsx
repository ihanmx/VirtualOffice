import { useTranslation } from 'react-i18next'
import { ChartLegend, Panel, StackedBars, type BarSeries } from '@/shared/components/molecules'
import { adminMock } from '../../utils/admin.mock'

/** Stacked bars of on time / late / absent for the last 14 days (mock). */
export function PunctualityPanel() {
  const { t } = useTranslation()

  const series: BarSeries[] = [
    { key: 'onTime', label: t('admin.overview.stats.onTime'), color: 'bg-brand-to' },
    { key: 'late', label: t('admin.overview.stats.late'), color: 'bg-warning-hover' },
    { key: 'absent', label: t('admin.overview.stats.absent'), color: 'bg-error' },
  ]
  const data = adminMock.punctuality.map((values, index) => ({
    label: t('admin.overview.punctuality.day', { count: 14 - index }),
    values,
  }))

  return (
    <Panel
      title={t('admin.overview.punctuality.title')}
      action={<ChartLegend series={series} />}
      className="h-full"
    >
      <StackedBars series={series} data={data} className="mt-6" />
    </Panel>
  )
}
