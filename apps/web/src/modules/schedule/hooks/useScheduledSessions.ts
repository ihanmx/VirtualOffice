import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useSession } from '@/modules/auth'
import type { SessionColor, WeeklySession } from '@/shared/types/schedule'
import { sessionsApi, sessionsKeys, type ScheduledSessionDto } from '../api/sessions.api'

/** Sessions in a date range ("YYYY-MM-DD"), cancelled ones left out. */
export function useScheduledSessions(from: string, to: string) {
  const { organization } = useSession()
  return useQuery({
    queryKey: sessionsKeys.range(from, to),
    queryFn: () => sessionsApi.list(from, to),
    enabled: !!organization,
    select: (sessions) => sessions.filter((session) => session.state !== 'cancelled'),
  })
}

/** Only the signed-in member's own sessions (mentors also receive their students'). */
export function useOwnSessions(from: string, to: string) {
  const { membership } = useSession()
  const query = useScheduledSessions(from, to)
  const own = useMemo(
    () => (query.data ?? []).filter((s) => s.membership.id === membership?.membershipId),
    [query.data, membership?.membershipId],
  )
  return { ...query, own }
}

const COLORS: SessionColor[] = ['purple', 'blue', 'teal', 'pink', 'amber']
const hhmm = (time: string | null | undefined, iso: string, timeZone: string) =>
  time?.slice(0, 5) ??
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(
    new Date(iso),
  )

/**
 * Sessions of one week as calendar entries: each on its own weekday, in the session's local
 * time. One colour per schedule.
 */
export function toWeekCalendar(sessions: ScheduledSessionDto[]): WeeklySession[] {
  const colors = new Map<string, SessionColor>()
  return sessions.map((session) => {
    if (!colors.has(session.schedule_id)) {
      colors.set(session.schedule_id, COLORS[colors.size % COLORS.length]!)
    }
    const zone = session.timezone ?? 'UTC'
    return {
      id: session.id,
      title: session.policy?.name ?? '',
      daysOfWeek: [new Date(`${session.local_date}T12:00:00`).getDay()],
      startTime: hhmm(session.policy?.start_time, session.starts_at, zone),
      endTime: hhmm(session.policy?.end_time, session.ends_at, zone),
      graceMin: session.policy?.grace_minutes ?? 0,
      color: colors.get(session.schedule_id)!,
    }
  })
}
