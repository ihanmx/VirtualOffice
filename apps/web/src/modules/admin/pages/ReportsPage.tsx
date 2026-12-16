import { Mail } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import {
  BarChart,
  ChartLegend,
  Panel,
  SegmentedControl,
  TrendChart,
  type ChartSeries,
} from '@/shared/components/molecules'
import { EmailScheduleDialog } from '../components/EmailScheduleDialog'
import { MemberReportTable } from '../components/MemberReportTable'
import type { ReportPeriod } from '../types/admin.types'
import { reportFor } from '../utils/reports.mock'

const PERIODS: ReportPeriod[] = ['daily', 'weekly', 'monthly']

/** Reports — source: docs/ui/02-admin-dashboard/Reports(-1).png (mock data). */
export function ReportsPage() {
  const { t } = useTranslation()
  const [period, setPeriod] = useState<ReportPeriod>('monthly')
  const [emailOpen, setEmailOpen] = useState(false)
  const report = useMemo(() => reportFor(period), [period])

  const hoursSeries: ChartSeries[] = [
    { key: 'connected', label: t('admin.reports.connected'), color: 'var(--vo-brand-gradient-to)' },
    { key: 'scheduled', label: t('admin.reports.scheduled'), color: 'var(--vo-web-night-card)' },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-h4 font-bold text-fg-default lg:text-h3">{t('admin.nav.reports')}</h2>
        <p className="mt-2 text-body-1 text-fg-slate">{t('admin.reports.subtitle')}</p>
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <SegmentedControl
          label={t('admin.reports.period')}
          value={period}
          onChange={setPeriod}
          className="p-2"
          itemClassName="px-8"
          options={PERIODS.map((value) => ({ value, label: t(`admin.reports.periods.${value}`) }))}
        />
        <Button size="md" className="h-10 px-4" onClick={() => setEmailOpen(true)}>
          <Mail aria-hidden="true" />
          {t('admin.reports.email.title')}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title={<span className="text-body-1">{t('admin.reports.hoursTitle')}</span>}
          action={<ChartLegend series={hoursSeries} />}
        >
          <BarChart
            layout="grouped"
            data={report.hours}
            series={hoursSeries}
            xKey="label"
            showXAxis
          />
        </Panel>
        <Panel
          title={<span className="text-body-1">{t('admin.reports.trendTitle')}</span>}
          action={<span className="text-body-4 text-brand-to">%</span>}
        >
          <TrendChart
            data={report.punctuality}
            valueKey="value"
            xKey="label"
            label={t('admin.reports.columns.punctuality')}
            unit="%"
            domain={[60, 100]}
          />
        </Panel>
      </div>

      <Panel title={<span className="text-body-1">{t('admin.reports.byMember')}</span>}>
        <MemberReportTable members={report.members} />
      </Panel>

      <EmailScheduleDialog open={emailOpen} onOpenChange={setEmailOpen} />
    </div>
  )
}
