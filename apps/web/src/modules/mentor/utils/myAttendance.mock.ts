import type { AttendedSession, DayAttendance } from '@/shared/types/attendance'
import type { MyAttendanceStats } from '../types/mentor.types'

// TODO(api): replace with the mentor's own attendance report.

/** Month shown in the calendar ("YYYY-MM"). */
export const attendanceMonth = '2026-12'

export const myAttendanceStats: MyAttendanceStats = {
  punctuality: 96,
  punctualityTrend: 2,
  attended: 22,
  scheduled: 23,
  avgLatenessMin: 1,
  connectedHours: 84,
}

/** Final status per session day ("YYYY-MM-DD"); Fridays have no session. */
export const attendanceDays: Record<string, DayAttendance> = {
  '2026-12-01': 'onTime',
  '2026-12-02': 'onTime',
  '2026-12-03': 'late',
  '2026-12-05': 'onTime',
  '2026-12-06': 'onTime',
  '2026-12-07': 'absent',
  '2026-12-08': 'onTime',
  '2026-12-09': 'onTime',
  '2026-12-10': 'onTime',
  '2026-12-12': 'late',
  '2026-12-13': 'onTime',
  '2026-12-14': 'partial',
  '2026-12-15': 'onTime',
  '2026-12-16': 'excused',
}

/** Newest first. */
export const recentSessions: AttendedSession[] = [
  { id: 'r1', title: 'Frontend cohort', date: '2026-12-16', start: '18:00', status: 'excused' },
  { id: 'r2', title: 'Office hours', date: '2026-12-15', start: '14:00', status: 'onTime' },
  { id: 'r3', title: 'Frontend cohort', date: '2026-12-15', start: '18:00', status: 'onTime' },
  { id: 'r4', title: 'Project review', date: '2026-12-14', start: '18:00', status: 'partial' },
  {
    id: 'r5',
    title: 'Frontend cohort',
    date: '2026-12-12',
    start: '18:00',
    status: 'late',
    latenessMin: 4,
  },
]
