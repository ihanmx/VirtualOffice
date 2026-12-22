import { addWeeks, endOfWeek, format, startOfWeek } from 'date-fns'
import { useMemo } from 'react'
import { useAttendanceRows } from '@/modules/attendance'
import { useOwnSessions } from '@/modules/schedule'
import { useNow } from '@/shared/hooks/useNow'
import { useToday } from '@/shared/hooks/useToday'
import type { SessionState } from '@/shared/types/schedule'
import type { MentorSession, SessionTurnout } from '../types/mentor.types'

export type SessionsWeek = 'thisWeek' | 'nextWeek' | 'past'

const OFFSET: Record<SessionsWeek, number> = { past: -1, thisWeek: 0, nextWeek: 1 }
const ATTENDED = new Set(['on_time', 'late', 'partial'])

/**
 * The mentor's own sessions in a week, with their students' turnout (sessions of their students
 * that start at the same time). Times in each session's local time.
 */
export function useMentorSessions(week: SessionsWeek): {
  sessions: MentorSession[]
  loading: boolean
} {
  const today = useToday()
  const now = useNow().getTime()
  const range = useMemo(() => {
    const day = addWeeks(today, OFFSET[week])
    return {
      from: format(startOfWeek(day), 'yyyy-MM-dd'),
      to: format(endOfWeek(day), 'yyyy-MM-dd'),
    }
  }, [today, week])
  const sessions = useOwnSessions(range.from, range.to)
  const rows = useAttendanceRows(range)

  const list = useMemo((): MentorSession[] => {
    const todayKey = format(today, 'yyyy-MM-dd')
    const own = [...sessions.own].sort((a, b) => a.starts_at.localeCompare(b.starts_at))
    const nextId = own.find((s) => new Date(s.starts_at).getTime() > now)?.id
    return own.map((session) => {
      const start = new Date(session.starts_at).getTime()
      const end = new Date(session.ends_at).getTime()
      const students = (sessions.data ?? []).filter(
        (s) => s.membership.role === 'student' && s.starts_at === session.starts_at,
      )
      const studentRows = (rows.data ?? []).filter(
        (r) =>
          r.membership.role === 'student' &&
          new Date(r.starts_at).getTime() === start &&
          ATTENDED.has(r.status),
      )
      const state: SessionState =
        end < now
          ? 'done'
          : session.id === nextId
            ? 'next'
            : session.local_date === todayKey
              ? 'today'
              : 'upcoming'
      const turnout: SessionTurnout =
        end < now
          ? { kind: 'attended', count: studentRows.length, total: students.length }
          : start <= now
            ? { kind: 'joined', count: studentRows.length }
            : { kind: 'expected', count: students.length }
      const clock = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: session.timezone ?? 'UTC',
      })
      return {
        id: session.id,
        title: session.policy?.name ?? '',
        date: session.local_date,
        start: clock.format(start),
        end: clock.format(end),
        place: session.room?.name ?? '',
        roomId: session.room?.id,
        color: 'purple',
        state,
        turnout,
      }
    })
  }, [now, sessions.own, sessions.data, rows.data, today])
  return { sessions: list, loading: sessions.isLoading }
}
