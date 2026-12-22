import { format, subDays } from 'date-fns'
import { useMemo } from 'react'
import {
  toAppStatus,
  useAttendanceDashboard,
  useAttendanceRows,
  useCorrectionRequests,
  type AttendanceStats,
} from '@/modules/attendance'
import { avatarToneFor } from '@/shared/components/atoms/Avatar/avatar.utils'
import { useToday } from '@/shared/hooks/useToday'
import type {
  ContactRow,
  LiveMember,
  OverviewStats,
  ReviewItem,
  TeamFilter,
  TeamScore,
} from '../types/admin.types'
import { usePresence } from './useMembers'

const ymd = (date: Date) => format(date, 'yyyy-MM-dd')
const BAR_COLORS = ['bg-brand-from', 'bg-brand-to', 'bg-brand-via']

type Stats = Partial<AttendanceStats> | undefined

/** Today's dashboard numbers vs yesterday (whole organization or one team). */
export function useOverviewStats(team: TeamFilter): OverviewStats & { loading: boolean } {
  const today = useToday()
  const range = useMemo(() => ({ from: ymd(subDays(today, 1)), to: ymd(today) }), [today])
  const { data, isLoading } = useAttendanceDashboard(range)
  const result = useMemo((): OverviewStats => {
    const day = (date: string): Stats => {
      if (team === 'all') return data?.days.find((d) => d.date === date)
      // Per-team numbers come for the whole range only.
      return date === range.to
        ? data?.teams.find((t) => (t.team?.name ?? t.name) === team)
        : undefined
    }
    const now = day(range.to)
    const before = day(range.from)
    return {
      present: (now?.on_time ?? 0) + (now?.late ?? 0) + (now?.partial ?? 0),
      expected: now?.expected ?? 0,
      onTime: now?.on_time ?? 0,
      onTimeTrend: (now?.on_time ?? 0) - (before?.on_time ?? 0),
      late: now?.late ?? 0,
      lateTrend: (now?.late ?? 0) - (before?.late ?? 0),
      absent: now?.absent ?? 0,
      pending: now?.pending_review ?? 0,
    }
  }, [data, team, range])
  return { ...result, loading: isLoading }
}

/** Late and absent people on a day, with their phone numbers. */
export function useLateAndAbsent(date: Date) {
  const day = ymd(date)
  const filters = useMemo(() => ({ from: day, to: day }), [day])
  const { data } = useAttendanceRows(filters)
  return useMemo(() => {
    const contacts = (status: 'late' | 'absent'): ContactRow[] =>
      (data ?? [])
        // Not joined yet is not Absent until the session is over (SRS §5.3).
        .filter((row) => row.status === status && (status === 'late' || row.finalized))
        .map((row) => ({
          name: row.membership.name,
          tone: avatarToneFor(row.membership.name),
          phone: row.membership.phone ?? '',
        }))
    return { late: contacts('late'), absent: contacts('absent') }
  }, [data])
}

/** Last 14 days: [on time, late, absent] per day, oldest first. */
export function usePunctuality(): [number, number, number][] {
  const today = useToday()
  const range = useMemo(() => ({ from: ymd(subDays(today, 13)), to: ymd(today) }), [today])
  const { data } = useAttendanceDashboard(range)
  return useMemo(
    () =>
      Array.from({ length: 14 }, (_, index) => {
        const date = ymd(subDays(today, 13 - index))
        const day = data?.days.find((d) => d.date === date)
        return [day?.on_time ?? 0, day?.late ?? 0, day?.absent ?? 0]
      }),
    [data, today],
  )
}

/** Pending review requests (the admin's queue), for any day. */
export function useReviewQueue() {
  const { data, isPending, isError, refetch } = useCorrectionRequests('pending')
  const items = useMemo<ReviewItem[]>(
    () =>
      (data ?? []).map((request) => {
        const { membership } = request.attendance
        const asker = request.requested_by?.name ?? ''
        return {
          id: request.id,
          attendanceId: request.attendance.id,
          name: membership.name,
          tone: avatarToneFor(membership.name),
          status: toAppStatus(request.attendance.status),
          detail: request.reason ?? '',
          requestedBy: asker === membership.name ? '' : asker,
          session: request.attendance.schedule_name ?? '',
          date: request.attendance.local_date,
        }
      }),
    [data],
  )
  return { items, isPending, isError, refetch }
}

/** Who is in the office now and where. */
export function useLiveMembers(): LiveMember[] {
  const { data } = usePresence()
  return useMemo(
    () =>
      (data ?? []).map((entry) => ({
        name: entry.membership.name,
        tone: avatarToneFor(entry.membership.name),
        place: entry.place?.room?.name ?? '',
        state: entry.place?.in_conversation ? 'conversation' : 'available',
      })),
    [data],
  )
}

/** Punctuality per team over the last 7 days. */
export function useTeamsCompared(): TeamScore[] {
  const today = useToday()
  const range = useMemo(() => ({ from: ymd(subDays(today, 6)), to: ymd(today) }), [today])
  const { data } = useAttendanceDashboard(range)
  return useMemo(
    () =>
      (data?.teams ?? []).map((entry, index) => ({
        team: entry.team?.name ?? entry.name ?? '',
        punctual: Math.round((entry.punctuality_rate ?? 0) * 100),
        color: BAR_COLORS[index % BAR_COLORS.length]!,
      })),
    [data],
  )
}
