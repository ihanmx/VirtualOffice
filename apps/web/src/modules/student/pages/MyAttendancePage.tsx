import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { Button } from '@/shared/components/atoms'
import { PageHeader, SegmentedControl, StatCard } from '@/shared/components/molecules'
import {
  AttendanceMonthCard,
  ExportButton,
  RecentSessionsPanel,
} from '@/shared/components/organisms'
import { monthAttendanceDocument } from '@/shared/utils/attendance'
import { RequestReviewDialog } from '../components/RequestReviewDialog'
import type { AttendanceMonth } from '../types/student.types'
import { attendanceByMonth, recentSessions } from '../utils/attendance.mock'

const MONTHS: AttendanceMonth[] = ['thisMonth', 'lastMonth']

/** The student's own attendance — source: docs/ui/04-student-dashboard/My schedules-1.png (mock data). */
export function MyAttendancePage() {
  const { t, i18n } = useTranslation()
  const { organization } = useSession()
  const [period, setPeriod] = useState<AttendanceMonth>('thisMonth')
  const [requesting, setRequesting] = useState(false)
  const [sessions, setSessions] = useState(recentSessions)
  const { month, days, stats } = attendanceByMonth[period]
  const exportDoc = useMemo(
    () =>
      monthAttendanceDocument({
        t,
        locale: i18n.language,
        title: t('dashboard.nav.myAttendance'),
        month,
        days,
        organization,
      }),
    [t, i18n.language, month, days, organization],
  )

  const counts = [
    ['onTime', stats.onTime],
    ['late', stats.late],
    ['absent', stats.absent],
    ['excused', stats.excused],
  ] as const

  // TODO(api): send the review request to the org admins.
  const requestReview = (sessionId: string) =>
    setSessions((current) =>
      current.map((session) =>
        session.id === sessionId ? { ...session, reviewRequested: true } : session,
      ),
    )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('dashboard.nav.myAttendance')}
        subtitle={t('student.attendance.subtitle')}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Button size="md" className="px-4 text-body-1" onClick={() => setRequesting(true)}>
              {t('student.attendance.requestReview')}
            </Button>
            <ExportButton document={exportDoc} className="h-10 px-3 text-body-2" />
            <SegmentedControl
              label={t('student.attendance.month')}
              value={period}
              onChange={setPeriod}
              options={MONTHS.map((value) => ({
                value,
                label: t(`student.attendance.months.${value}`),
              }))}
              className="border border-line-strong"
              itemClassName="px-3 text-body-2"
            />
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          size="sm"
          tone="night"
          className="min-h-27"
          label={t('student.attendance.rate')}
          value={`${stats.rate}%`}
          footnote={t(
            stats.rate >= stats.minimum
              ? 'student.attendance.aboveMinimum'
              : 'student.attendance.belowMinimum',
          )}
        />
        {counts.map(([status, value]) => (
          <StatCard
            key={status}
            size="sm"
            className="min-h-27"
            label={t(`attendance.status.${status}`)}
            value={value}
          />
        ))}
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <AttendanceMonthCard month={month} days={days} />
        <RecentSessionsPanel sessions={sessions} />
      </div>

      <RequestReviewDialog
        open={requesting}
        onOpenChange={setRequesting}
        sessions={sessions}
        onSubmit={(values) => requestReview(values.sessionId)}
      />
    </div>
  )
}
