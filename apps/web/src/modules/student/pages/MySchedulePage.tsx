import { useSession } from '@/modules/auth'
import { AddToCalendar } from '@/modules/calendar'
import { toWeekCalendar, useOwnSessions } from '@/modules/schedule'
import { addWeeks, endOfWeek, format, startOfWeek } from 'date-fns'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeader, PageSkeleton, SegmentedControl } from '@/shared/components/molecules'
import { WeekCalendar } from '@/shared/components/organisms'
import { useToday } from '@/shared/hooks/useToday'
import type { ScheduleWeek } from '../types/student.types'

const WEEKS: ScheduleWeek[] = ['thisWeek', 'nextWeek']

/** My schedule — source: docs/ui/04-student-dashboard/My schedules.png Data: own scheduled sessions. */
export function MySchedulePage() {
  const { organization } = useSession()
  const { t } = useTranslation()
  const today = useToday()
  const [week, setWeek] = useState<ScheduleWeek>('thisWeek')
  const date = useMemo(() => (week === 'thisWeek' ? today : addWeeks(today, 1)), [week, today])
  const { own, isLoading: scheduleLoading } = useOwnSessions(
    format(startOfWeek(date), 'yyyy-MM-dd'),
    format(endOfWeek(date), 'yyyy-MM-dd'),
  )
  const sessions = useMemo(() => toWeekCalendar(own), [own])
  // "Asia/Riyadh" → "Riyadh"
  const city = (organization?.timezone ?? '').split('/').at(-1)?.replaceAll('_', ' ')

  if (scheduleLoading) return <PageSkeleton header layout="calendar" />

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('student.schedule.title')}
        subtitle={t('student.schedule.subtitle', { city })}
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

      <WeekCalendar sessions={sessions} date={date} showGrace={false} highlightToday />
    </div>
  )
}
