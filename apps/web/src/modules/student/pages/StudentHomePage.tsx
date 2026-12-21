import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { useSession } from '@/modules/auth'
import { useRecordingList } from '@/modules/recordings'
import { Button, buttonVariants } from '@/shared/components/atoms'
import { PageHeader, PageSkeleton, StatCard } from '@/shared/components/molecules'
import { NextSessionCard, TodaySessionsPanel } from '@/shared/components/organisms'
import { cn } from '@/shared/utils/cn'
import { MentorNotePanel } from '../components/MentorNotePanel'
import { NewRecordingsPanel } from '../components/NewRecordingsPanel'
import { useStudentHome } from '../hooks/useStudentHome'
import type { MentorNote } from '../types/student.types'

/** No backend source for a mentor note yet; the panel shows only when there is one. */
const mentorNote: MentorNote | null = null

/** Student home ("My day") — source: docs/ui/04-student-dashboard/Home (1).png Data: own sessions, attendance and mentorship. */
export function StudentHomePage() {
  const { firstName } = useSession()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const home = useStudentHome()
  const { cohort, nextSession, todaySessions, stats } = home
  const recordings = useRecordingList().data
  // The latest recordings already in Drive.
  const newRecordings = useMemo(
    () =>
      (recordings ?? [])
        .filter((recording) => recording.upload.state === 'uploaded')
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 3),
    [recordings],
  )
  const aboveMinimum = stats.attendanceRate >= stats.minimum

  if (home.loading) return <PageSkeleton header layout="dashboard" />

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('student.home.greeting', { name: firstName })}
        subtitle={t('student.home.subtitle', { cohort: cohort.name, mentor: cohort.mentor })}
      />

      {nextSession && (
        <NextSessionCard
          {...nextSession}
          detail={t('student.home.nextDetail', {
            place: nextSession.place,
            mentor: nextSession.mentor,
            grace: nextSession.graceMin,
          })}
          actions={
            <Button
              size="md"
              className="px-4"
              // TODO(realtime): join the session's room once the office world is live.
              onClick={() => void navigate(paths.student.office)}
            >
              {t('student.home.enterOffice')}
            </Button>
          }
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          size="sm"
          tone="night"
          className="min-h-27"
          label={t('student.home.stats.attendance')}
          value={`${stats.attendanceRate}%`}
          footnote={t(
            aboveMinimum ? 'student.home.stats.aboveMinimum' : 'student.home.stats.belowMinimum',
            { percent: stats.minimum },
          )}
        />
        <StatCard
          size="sm"
          className="min-h-27"
          label={t('student.home.stats.timesLate')}
          value={stats.timesLateThisMonth}
          footnote={<span className="text-fg-warning">{t('student.home.stats.thisMonth')}</span>}
        />
        <StatCard
          size="sm"
          className="min-h-27"
          label={t('student.home.stats.connected')}
          value={t('common.hours', { count: stats.connectedHours })}
          footnote={
            <span className="text-fg-slate">
              {t('student.home.stats.ofScheduled', { count: stats.scheduledHours })}
            </span>
          }
        />
        <StatCard
          size="sm"
          className="min-h-27"
          label={t('student.home.stats.sessionsLeft')}
          value={stats.sessionsLeftThisWeek}
        />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <TodaySessionsPanel
          title={t('student.home.todaySchedule')}
          sessions={todaySessions}
          action={
            <Link
              to={paths.student.schedule}
              className={cn(buttonVariants({ variant: 'link' }), 'text-body-2')}
            >
              {t('student.home.fullSchedule')}
            </Link>
          }
          footer={
            <p className="mt-4 rounded-16 bg-background p-4 text-body-2 text-fg-slate">
              {t('student.home.attendanceNote')}
            </p>
          }
        />
        {mentorNote && <MentorNotePanel note={mentorNote} />}
        <NewRecordingsPanel recordings={newRecordings} />
      </div>
    </div>
  )
}
