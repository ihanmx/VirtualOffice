import { Mail } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { Button } from '@/shared/components/atoms'
import {
  Alert,
  BarChart,
  ChartLegend,
  type ChartSeries,
  PageHeader,
  PageSkeleton,
  Panel,
  SegmentedControl,
  TrendChart,
} from '@/shared/components/molecules'
import { ExportButton } from '@/shared/components/organisms'
import type { ExportDocument } from '@/shared/utils/export'
import { EmailScheduleDialog } from '../components/EmailScheduleDialog'
import { MemberReportTable } from '../components/MemberReportTable'
import { ReportEmailsPanel } from '../components/ReportEmailsPanel'
import type { MemberReport, ReportPeriod } from '../types/admin.types'
import { useTeamLabel } from '../hooks/useMembers'
import { useReport } from '../hooks/useReport'

const PERIODS: ReportPeriod[] = ['daily', 'weekly', 'monthly']

/** Reports — source: docs/ui/02-admin-dashboard/Reports(-1).png. Data: attendance dashboard + summary. */
export function ReportsPage() {
  const { t } = useTranslation()
  const { organization } = useSession()
  const [period, setPeriod] = useState<ReportPeriod>('monthly')
  const [emailOpen, setEmailOpen] = useState(false)
  /** Confirmation after an email schedule is saved. */
  const [scheduled, setScheduled] = useState<string | null>(null)
  const report = useReport(period)
  const teamLabel = useTeamLabel()

  const exportDoc = useMemo<ExportDocument<MemberReport>>(
    () => ({
      title: t('admin.reports.byMember'),
      subtitle: t(`admin.reports.periods.${period}`),
      filename: `report-${period}`,
      organization: organization?.name,
      timezone: organization?.timezone,
      rows: report.members,
      columns: [
        { key: 'member', label: t('attendance.columns.member'), value: (m) => m.name },
        {
          key: 'role',
          label: t('admin.attendance.role'),
          value: (m) => t(`roles.${m.role}`),
          csv: (m) => m.role,
        },
        {
          key: 'team',
          label: t('attendance.columns.team'),
          value: (m) => teamLabel(m.team),
        },
        {
          key: 'sessions_attended',
          label: t('admin.reports.columns.sessions'),
          value: (m) => `${m.sessionsAttended} / ${m.sessionsScheduled}`,
          csv: (m) => m.sessionsAttended,
        },
        { key: 'sessions_scheduled', label: '', value: (m) => m.sessionsScheduled, only: 'csv' },
        {
          key: 'punctuality_percent',
          label: t('admin.reports.columns.punctuality'),
          value: (m) => `${m.punctuality}%`,
          csv: (m) => m.punctuality,
        },
        {
          key: 'avg_lateness_min',
          label: t('admin.reports.columns.avgLateness'),
          value: (m) => t('common.minutes', { count: m.avgLatenessMin }),
          csv: (m) => m.avgLatenessMin,
        },
        {
          key: 'connected_hours',
          label: t('admin.reports.columns.connected'),
          value: (m) => `${m.connectedHours}h / ${m.scheduledHours}h`,
          csv: (m) => m.connectedHours,
        },
        { key: 'scheduled_hours', label: '', value: (m) => m.scheduledHours, only: 'csv' },
        {
          key: 'left_early',
          label: t('admin.reports.columns.leftEarly'),
          value: (m) => m.leftEarly,
        },
      ],
    }),
    [report, period, organization, t, teamLabel],
  )

  const hoursSeries: ChartSeries[] = [
    { key: 'connected', label: t('admin.reports.connected'), color: 'var(--vo-brand-gradient-to)' },
    { key: 'scheduled', label: t('admin.reports.scheduled'), color: 'var(--vo-web-night-card)' },
  ]

  if (report.loading) return <PageSkeleton header layout="dashboard" />

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nav.reports')}
        subtitle={t('admin.reports.subtitle')}
        actions={<ExportButton document={exportDoc} />}
      />

      <div className="flex flex-wrap items-center gap-6">
        <SegmentedControl
          label={t('admin.reports.period')}
          value={period}
          onChange={setPeriod}
          className="p-2"
          itemClassName="px-8"
          options={PERIODS.map((value) => ({ value, label: t(`admin.reports.periods.${value}`) }))}
        />
        <Button size="md" className="px-4" onClick={() => setEmailOpen(true)}>
          <Mail aria-hidden="true" />
          {t('admin.reports.email.title')}
        </Button>
      </div>

      {scheduled && (
        <Alert tone="success">
          <span className="flex flex-wrap items-center justify-between gap-3">
            {scheduled}
            <Button
              variant="neutral"
              size="md"
              className="border-line-strong px-4"
              onClick={() => setScheduled(null)}
            >
              {t('admin.reports.email.dismiss')}
            </Button>
          </span>
        </Alert>
      )}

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
            domain={[0, 100]}
          />
        </Panel>
      </div>

      <Panel title={<span className="text-body-1">{t('admin.reports.byMember')}</span>}>
        <MemberReportTable members={report.members} />
      </Panel>

      <ReportEmailsPanel />

      <EmailScheduleDialog
        open={emailOpen}
        onOpenChange={setEmailOpen}
        onScheduled={({ frequency, emails }) =>
          setScheduled(
            t('admin.reports.email.scheduled', {
              period: t(`admin.reports.periods.${frequency}`).toLowerCase(),
              count: emails.length,
              email: emails[0],
            }),
          )
        }
      />
    </div>
  )
}
