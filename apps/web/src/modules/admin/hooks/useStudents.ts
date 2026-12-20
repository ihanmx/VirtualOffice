import { format, isSameMonth, parseISO, subDays } from 'date-fns'
import { useMemo } from 'react'
import { toAppStatus, useAttendanceRows, useAttendanceSummary } from '@/modules/attendance'
import { useOrganizationDetails } from '@/modules/auth'
import { avatarToneFor } from '@/shared/components/atoms/Avatar/avatar.utils'
import type { HeatmapDay } from '@/shared/components/molecules'
import { useToday } from '@/shared/hooks/useToday'
import type { Student, StudentStanding, StudentStats } from '../types/admin.types'
import { useMemberships } from './useMembers'

const ymd = (date: Date) => format(date, 'yyyy-MM-dd')
/** Heatmap: the last 20 session days (4 weeks × 5), oldest first. */
const HEATMAP_DAYS = 20
/** Within this many points above the minimum: "watching". */
const WATCH_MARGIN = 5

function standing(attendance: number, minimum: number, hasSessions: boolean): StudentStanding {
  if (!hasSessions) return 'onTrack'
  if (attendance < minimum) return 'belowMin'
  if (attendance < minimum + WATCH_MARGIN) return 'watching'
  return 'onTrack'
}

/** Students with their last-4-weeks attendance (admins). */
export function useStudents(): { students: Student[]; stats: StudentStats; isLoading: boolean } {
  const today = useToday()
  const month = useMemo(() => ({ from: ymd(subDays(today, 27)), to: ymd(today) }), [today])
  const memberships = useMemberships()
  const organization = useOrganizationDetails()
  const summary = useAttendanceSummary(month)
  const rows = useAttendanceRows(month)
  const minimum = organization.data?.min_attendance_percent ?? 80

  return useMemo(() => {
    const totals = new Map((summary.data ?? []).map((row) => [row.membership.id, row]))
    const days = new Map<string, { date: string; day: HeatmapDay }[]>()
    for (const row of rows.data ?? []) {
      const status = toAppStatus(row.status)
      const day: HeatmapDay =
        status === 'onTime' || status === 'late' || status === 'absent' ? status : 'none'
      const list = days.get(row.membership.id) ?? []
      list.push({ date: row.local_date, day })
      days.set(row.membership.id, list)
    }
    const weekAgo = ymd(subDays(today, 6))
    const twoWeeksAgo = ymd(subDays(today, 13))
    let lateThisWeek = 0
    let lateLastWeek = 0
    for (const row of rows.data ?? []) {
      if (row.status !== 'late' || row.membership.role !== 'student') continue
      if (row.local_date >= weekAgo) lateThisWeek++
      else if (row.local_date >= twoWeeksAgo) lateLastWeek++
    }

    const students = (memberships.data ?? [])
      .filter((m) => m.role === 'student' && m.status !== 'deactivated')
      .map<Student>((m) => {
        const total = totals.get(m.id)
        const attendance = Math.round((total?.attendance_rate ?? 0) * 100)
        const recent = (days.get(m.id) ?? [])
          .sort((a, b) => a.date.localeCompare(b.date))
          .slice(-HEATMAP_DAYS)
          .map((d) => d.day)
        return {
          id: m.id,
          name: m.user.name,
          tone: avatarToneFor(m.user.name),
          phone: m.user.phone ?? '',
          team: m.teams[0]?.name ?? '',
          mentor: (m.mentors ?? []).map((mentor) => mentor.name).join(', '),
          attendance,
          late: total?.late ?? 0,
          connectedHours: Math.round((total?.connected_seconds ?? 0) / 3600),
          standing: standing(attendance, minimum, (total?.expected ?? 0) > 0),
          joinedAt: m.created_at ?? '',
          lastSeenAt: m.last_seen_at ?? '',
          recent: [...Array<HeatmapDay>(HEATMAP_DAYS - recent.length).fill('none'), ...recent],
        }
      })

    return {
      students,
      stats: {
        newThisMonth: students.filter((s) => s.joinedAt && isSameMonth(parseISO(s.joinedAt), today))
          .length,
        minimumAttendance: minimum,
        lateThisWeek,
        lateTrend: lateThisWeek - lateLastWeek,
      },
      isLoading: memberships.isLoading,
    }
  }, [memberships.data, memberships.isLoading, summary.data, rows.data, minimum, today])
}
