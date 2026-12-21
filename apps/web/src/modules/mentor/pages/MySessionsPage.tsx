import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { AddToCalendar } from '@/modules/calendar'
import { PageHeader, PageSkeleton, SegmentedControl } from '@/shared/components/molecules'
import { SessionRow } from '../components/SessionRow'
import { useMentorSessions, type SessionsWeek } from '../hooks/useMentorSessions'

const WEEKS: SessionsWeek[] = ['thisWeek', 'nextWeek', 'past']

/** My sessions — source: docs/ui/03-mentor-dashboard/My sessions.png Data: own scheduled sessions + students' attendance. */
export function MySessionsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [week, setWeek] = useState<SessionsWeek>('thisWeek')
  const { sessions, loading } = useMentorSessions(week)

  if (loading) return <PageSkeleton header layout="table" />

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('mentor.nav.sessions')}
        subtitle={t('mentor.sessions.subtitle')}
        actions={
          <>
            <AddToCalendar />
            <SegmentedControl
              label={t('schedule.week')}
              value={week}
              onChange={setWeek}
              options={WEEKS.map((value) => ({ value, label: t(`schedule.weeks.${value}`) }))}
              className="border border-line-strong"
              itemClassName="px-3 text-body-2"
            />
          </>
        }
      />

      <section className="rounded-24 border border-line-strong bg-surface p-4 sm:p-5">
        {sessions.length === 0 ? (
          <p className="py-10 text-center text-body-2 text-fg-slate">{t('mentor.sessions.none')}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {sessions.map((session) => (
              <SessionRow
                key={session.id}
                session={session}
                // TODO(realtime): join this session's room once the office world is live.
                onJoin={() => void navigate(paths.mentor.office)}
                // TODO(api): open this session's recording in Drive.
                onRecording={() => void navigate(paths.mentor.recordings)}
                // TODO(api): session details (no design yet).
                onDetails={() => undefined}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
