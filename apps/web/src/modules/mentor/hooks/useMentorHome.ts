import { useQuery } from '@tanstack/react-query'
import { format, subDays } from 'date-fns'
import { useMemo } from 'react'
import { z } from 'zod'
import { useAttendanceRows, useAttendanceSummary, useMyAttendance } from '@/modules/attendance'
import { useOrganizationDetails, useSession } from '@/modules/auth'
import { useOwnSessions } from '@/modules/schedule'
import { ApiClient, organizationContext } from '@/services/api'
import { avatarToneFor } from '@/shared/components/atoms/Avatar/avatar.utils'
import { useNow } from '@/shared/hooks/useNow'
import { useToday } from '@/shared/hooks/useToday'
import { useMentorship } from '@/modules/schedule'
import type { FollowUpStudent, MentorStats, NextSession } from '../types/mentor.types'
import { useMentorSessions } from './useMentorSessions'

const ymd = (date: Date) => format(date, 'yyyy-MM-dd')
const presenceSchema = z.array(
  z.object({ membership: z.object({ id: z.string() }).loose() }).loose(),
)

/** Everything on the mentor's "My day" page, from sessions, attendance, presence and mentorship. */
export function useMentorHome(weekRecordings = 0) {
  const today = useToday()
  const now = useNow().getTime()
  const todayKey = ymd(today)
  const { organization } = useSession()
  const mentorship = useMentorship()
  const details = useOrganizationDetails()
  const { sessions: week } = useMentorSessions('thisWeek')
  const own = useOwnSessions(todayKey, todayKey)
  const todayRange = useMemo(() => ({ from: todayKey, to: todayKey }), [todayKey])
  const monthRange = useMemo(
    () => ({ from: ymd(subDays(today, 27)), to: todayKey }),
    [today, todayKey],
  )
  const rowsToday = useAttendanceRows(todayRange)
  const rowsMonth = useAttendanceRows(monthRange)
  const summary = useAttendanceSummary(monthRange)
  const mine = useMyAttendance()
  const presence = useQuery({
    queryKey: ['presence', organization?.id],
    queryFn: () => ApiClient.get(organizationContext.path('/presence'), { schema: presenceSchema }),
    enabled: !!organization,
    refetchInterval: 30_000,
  })

  const result = useMemo(() => {
    const minimum = details.data?.min_attendance_percent ?? 80
    const students = mentorship.data?.students ?? []
    const todaySessions = week.filter((session) => session.date === todayKey)
    const upcoming = todaySessions.find((s) => s.state === 'next' || s.state === 'today')
    const raw = own.own.find((s) => s.id === upcoming?.id)

    const nextSession: NextSession | null =
      upcoming && raw
        ? {
            title: upcoming.title,
            start: upcoming.start,
            end: upcoming.end,
            place: upcoming.place,
            roomId: upcoming.roomId,
            startsInMin: Math.max(
              0,
              Math.round((new Date(raw.starts_at).getTime() - now) / 60_000),
            ),
            expected:
              upcoming.turnout.kind === 'expected' ? upcoming.turnout.count : students.length,
            graceMin: raw.policy?.grace_minutes ?? 0,
          }
        : null

    const studentRows = (rowsToday.data ?? []).filter((r) => r.membership.role === 'student')
    const stats: MentorStats = {
      presentNow: presence.data?.length ?? 0,
      students: students.length,
      lateToday: studentRows.filter((r) => r.status === 'late').length,
      myAttendance: mine.stats.rate,
      minimumAttendance: minimum,
      weekRecordings,
    }

    // Follow-up: late more than once in 4 weeks, or below the minimum.
    const late = new Map<string, { name: string; times: number; seconds: number }>()
    for (const row of rowsMonth.data ?? []) {
      if (row.membership.role !== 'student' || row.status !== 'late') continue
      const entry = late.get(row.membership.id) ?? {
        name: row.membership.name,
        times: 0,
        seconds: 0,
      }
      entry.times++
      entry.seconds += row.counted_late_seconds
      late.set(row.membership.id, entry)
    }
    const followUps: FollowUpStudent[] = [
      ...[...late.entries()]
        .filter(([, e]) => e.times > 1)
        .map(([id, e]) => ({
          id,
          name: e.name,
          tone: avatarToneFor(e.name),
          reason: 'late' as const,
          lateMin: Math.round(e.seconds / 60 / e.times),
          times: e.times,
        })),
      ...(summary.data ?? [])
        .filter(
          (row) =>
            row.membership.role === 'student' &&
            row.expected > 0 &&
            Math.round((row.attendance_rate ?? 0) * 100) < minimum,
        )
        .map((row) => ({
          id: `${row.membership.id}:min`,
          name: row.membership.name,
          tone: avatarToneFor(row.membership.name),
          reason: 'belowMinimum' as const,
          percent: Math.round((row.attendance_rate ?? 0) * 100),
        })),
    ]

    return {
      cohort: {
        name: mentorship.data?.teams[0]?.name ?? organization?.name ?? '',
        students: students.length,
      },
      nextSession,
      todaySessions,
      stats,
      followUps,
    }
  }, [
    now,
    details.data,
    mentorship.data,
    week,
    own.own,
    rowsToday.data,
    rowsMonth.data,
    summary.data,
    presence.data,
    mine.stats.rate,
    organization,
    todayKey,
    weekRecordings,
  ])
  return { ...result, loading: mentorship.isLoading || own.isLoading || rowsMonth.isLoading }
}
