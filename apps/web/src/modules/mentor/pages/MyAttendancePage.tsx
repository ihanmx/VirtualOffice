import { useTranslation } from 'react-i18next'
import { PageHeader, StatCard } from '@/shared/components/molecules'
import { AttendanceMonthCard } from '../components/AttendanceMonthCard'
import { RecentSessionsPanel } from '../components/RecentSessionsPanel'
import {
  attendanceDays,
  attendanceMonth,
  myAttendanceStats as stats,
  recentSessions,
} from '../utils/myAttendance.mock'

/** The mentor's own attendance — source: docs/ui/03-mentor-dashboard/My attendance.png (mock data). */
export function MyAttendancePage() {
  const { t } = useTranslation()
  const trend = stats.punctualityTrend

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('dashboard.nav.myAttendance')}
        subtitle={t('mentor.myAttendance.subtitle')}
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
          value={t('mentor.myAttendance.stats.minutes', { count: stats.avgLatenessMin })}
        />
        <StatCard
          size="sm"
          className="min-h-27"
          label={t('mentor.myAttendance.stats.connected')}
          value={t('mentor.myAttendance.stats.hours', { count: stats.connectedHours })}
        />
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <AttendanceMonthCard month={attendanceMonth} days={attendanceDays} />
        <RecentSessionsPanel sessions={recentSessions} />
      </div>
    </div>
  )
}
