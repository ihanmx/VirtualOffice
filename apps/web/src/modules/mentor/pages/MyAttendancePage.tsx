import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useMyAttendance } from '@/modules/attendance'
import { useSession } from '@/modules/auth'
import { PageHeader, PageSkeleton, StatCard } from '@/shared/components/molecules'
import {
  AttendanceMonthCard,
  ExportButton,
  RecentSessionsPanel,
} from '@/shared/components/organisms'
import { monthAttendanceDocument } from '@/shared/utils/attendance'

/** The mentor's own attendance — source: docs/ui/03-mentor-dashboard/My attendance.png Data: own attendance rows + summary. */
export function MyAttendancePage() {
  const { t, i18n } = useTranslation()
  const { organization } = useSession()
  const attendance = useMyAttendance()
  const {
    month: attendanceMonth,
    days: attendanceDays,
    stats,
    sessions: recentSessions,
  } = attendance
  const trend = stats.punctualityTrend
  const exportDoc = useMemo(
    () =>
      monthAttendanceDocument({
        t,
        locale: i18n.language,
        title: t('dashboard.nav.myAttendance'),
        month: attendanceMonth,
        days: attendanceDays,
        organization,
      }),
    [t, i18n.language, organization, attendanceMonth, attendanceDays],
  )

  if (attendance.loading) return <PageSkeleton header layout="dashboard" />

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('dashboard.nav.myAttendance')}
        subtitle={t('mentor.myAttendance.subtitle')}
        actions={<ExportButton document={exportDoc} />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          size="sm"
          tone="night"
          className="min-h-27"
          label={t('mentor.myAttendance.stats.punctuality')}
          value={`${stats.punctuality}%`}
          footnote={`${trend >= 0 ? '▲' : '▼'} ${Math.abs(trend)}%`}
        />
        <StatCard
          size="sm"
          className="min-h-27"
          label={t('mentor.myAttendance.stats.attended')}
          value={`${stats.attended} / ${stats.scheduled}`}
        />
        <StatCard
          size="sm"
          className="min-h-27"
          label={t('mentor.myAttendance.stats.avgLateness')}
          value={t('common.minutes', { count: stats.avgLatenessMin })}
        />
        <StatCard
          size="sm"
          className="min-h-27"
          label={t('mentor.myAttendance.stats.connected')}
          value={t('common.hours', { count: stats.connectedHours })}
        />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <AttendanceMonthCard month={attendanceMonth} days={attendanceDays} />
        <RecentSessionsPanel sessions={recentSessions} />
      </div>
    </div>
  )
}
