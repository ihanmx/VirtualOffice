import { endOfWeek, format } from 'date-fns'
import { useMemo } from 'react'
import { useMyAttendance } from '@/modules/attendance'
import { useSession } from '@/modules/auth'
import { useMentorship, useOwnSessions } from '@/modules/schedule'
import { useNow } from '@/shared/hooks/useNow'
import { useToday } from '@/shared/hooks/useToday'
import type { DaySession, SessionState } from '@/shared/types/schedule'
import type { StudentHomeStats, StudentNextSession } from '../types/student.types'

const ymd = (date: Date) => format(date, 'yyyy-MM-dd')

/** The student's "My day": next session, today's sessions, month totals, cohort and mentor. */
export function useStudentHome() {
  const today = useToday()
  const now = useNow().getTime()
  const todayKey = ymd(today)
  const { organization } = useSession()
  const mentorship = useMentorship()
  const week = useOwnSessions(todayKey, ymd(endOfWeek(today)))
  const mine = useMyAttendance()

  const result = useMemo(() => {
    const mentor = (mentorship.data?.mentors ?? []).map((m) => m.name).join(', ')
    const sorted = [...week.own].sort((a, b) => a.starts_at.localeCompare(b.starts_at))
    const next = sorted.find((s) => new Date(s.ends_at).getTime() > now)
    const clock = (iso: string, zone: string | null | undefined) =>
      new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: zone ?? 'UTC',
      }).format(new Date(iso))

    const todaySessions: DaySession[] = sorted
      .filter((s) => s.local_date === todayKey)
      .map((s) => {
        const ended = new Date(s.ends_at).getTime() < now
        const state: SessionState = ended ? 'done' : s.id === next?.id ? 'next' : 'today'
        return {
          id: s.id,
          title: s.policy?.name ?? '',
          start: clock(s.starts_at, s.timezone),
          end: clock(s.ends_at, s.timezone),
          place: s.room?.name ?? '',
          color: 'purple',
          state,
        }
      })

    const nextSession: StudentNextSession | null = next
      ? {
          title: next.policy?.name ?? '',
          start: clock(next.starts_at, next.timezone),
          end: clock(next.ends_at, next.timezone),
          place: next.room?.name ?? '',
          roomId: next.room?.id,
          mentor,
          startsInMin: Math.max(0, Math.round((new Date(next.starts_at).getTime() - now) / 60_000)),
          graceMin: next.policy?.grace_minutes ?? 0,
        }
      : null

    const stats: StudentHomeStats = {
      attendanceRate: mine.stats.rate,
      minimum: mine.stats.minimum,
      timesLateThisMonth: mine.stats.late,
      connectedHours: mine.stats.connectedHours,
      scheduledHours: mine.stats.scheduledHours,
      sessionsLeftThisWeek: sorted.filter((s) => new Date(s.starts_at).getTime() > now).length,
    }

    return {
      cohort: {
        name: mentorship.data?.teams[0]?.name ?? organization?.name ?? '',
        mentor,
      },
      nextSession,
      todaySessions,
      stats,
    }
  }, [now, mentorship.data, week.own, mine.stats, organization, todayKey])
  return { ...result, loading: mentorship.isLoading || week.isLoading || mine.loading }
}
