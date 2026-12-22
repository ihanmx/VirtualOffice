import { format, startOfWeek } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { useSession } from '@/modules/auth'
import { useRecordingList } from '@/modules/recordings'
import { officeAddress } from '@/modules/world'
import { Button, buttonVariants } from '@/shared/components/atoms'
import { PageHeader, PageSkeleton, StatCard } from '@/shared/components/molecules'
import { NextSessionCard, TodaySessionsPanel } from '@/shared/components/organisms'
import { useToday } from '@/shared/hooks/useToday'
import { SCORE_TEXT, scoreTone } from '@/shared/utils/attendance'
import { cn } from '@/shared/utils/cn'
import { greetingKey } from '@/shared/utils/greeting'
import { FollowUpPanel } from '../components/FollowUpPanel'
import { useMentorHome } from '../hooks/useMentorHome'

/** Mentor home ("My day") — source: docs/ui/03-mentor-dashboard/Home.png Data: sessions, attendance, presence, mentorship. */
export function MentorHomePage() {
  const { firstName } = useSession()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const today = useToday()
  const recordings = useRecordingList().data
  const weekStart = format(startOfWeek(today), 'yyyy-MM-dd')
  const home = useMentorHome(
    recordings?.filter((recording) => recording.date >= weekStart).length ?? 0,
  )
  const { cohort, nextSession, todaySessions, stats, followUps } = home

  if (home.loading) return <PageSkeleton header layout="dashboard" />

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t(greetingKey(today), { name: firstName })}
        subtitle={t('mentor.home.subtitle', {
          sessions: t('mentor.home.sessionsCount', { count: todaySessions.length }),
          students: t('mentor.home.studentsCount', { count: cohort.students }),
          cohort: cohort.name,
        })}
      />

      {nextSession && (
        <NextSessionCard
          {...nextSession}
          detail={t('mentor.home.nextDetail', {
            place: nextSession.place,
            count: nextSession.expected,
            grace: nextSession.graceMin,
          })}
          actions={
            <>
              <Button
                size="md"
                className="px-4"
                onClick={() =>
                  void navigate(officeAddress(paths.mentor.office, nextSession.roomId))
                }
              >
                {t('mentor.home.join')}
              </Button>
              <Link
                to={paths.mentor.studentAttendance}
                className={cn(buttonVariants({ variant: 'inverse', size: 'md' }), 'px-4')}
              >
                {t('mentor.home.viewStudents')}
              </Link>
            </>
          }
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          size="sm"
          label={t('mentor.home.stats.presentNow')}
          value={stats.presentNow}
          footnote={
            <span className="text-fg-success">
              {t('mentor.home.stats.of', { count: stats.students })}
            </span>
          }
        />
        <StatCard
          size="sm"
          label={t('mentor.home.stats.lateToday')}
          value={stats.lateToday}
          footnote={<span className="text-fg-warning">{t('mentor.home.stats.afterGrace')}</span>}
        />
        <StatCard
          size="sm"
          label={t('mentor.home.stats.myAttendance')}
          value={`${stats.myAttendance}%`}
          footnote={
            <span className={SCORE_TEXT[scoreTone(stats.myAttendance, stats.minimumAttendance)]}>
              {t('mentor.home.stats.minimum', { percent: stats.minimumAttendance })}
            </span>
          }
        />
        <StatCard
          size="sm"
          label={t('mentor.home.stats.recordings')}
          value={stats.weekRecordings}
          footnote={<span className="text-fg-slate">{t('mentor.home.stats.uploaded')}</span>}
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <TodaySessionsPanel title={t('mentor.home.todaySessions')} sessions={todaySessions} />
        <FollowUpPanel students={followUps} />
      </div>
    </div>
  )
}
