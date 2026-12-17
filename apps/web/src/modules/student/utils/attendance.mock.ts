/** MOCK DATA — docs/ui/04-student-dashboard/My schedules-1.png. TODO(api): GET /me/attendance?month=. */
import type { AttendedSession } from '@/shared/types/attendance'
import type { AttendanceMonth, MonthAttendance } from '../types/student.types'

export const attendanceByMonth: Record<AttendanceMonth, MonthAttendance> = {
  thisMonth: {
    month: '2026-12',
    days: {
      '2026-12-01': 'onTime',
      '2026-12-02': 'onTime',
      '2026-12-03': 'late',
      '2026-12-05': 'onTime',
      '2026-12-06': 'onTime',
      '2026-12-07': 'absent',
      '2026-12-08': 'onTime',
      '2026-12-09': 'onTime',
      '2026-12-10': 'excused',
      '2026-12-12': 'onTime',
      '2026-12-13': 'late',
      '2026-12-14': 'onTime',
      '2026-12-15': 'partial',
      '2026-12-16': 'onTime',
    },
    stats: { rate: 92, minimum: 80, onTime: 17, late: 2, absent: 1, excused: 1 },
  },
  lastMonth: {
    month: '2026-11',
    days: {
      '2026-11-01': 'onTime',
      '2026-11-02': 'onTime',
      '2026-11-03': 'onTime',
      '2026-11-04': 'late',
      '2026-11-05': 'onTime',
      '2026-11-07': 'onTime',
      '2026-11-08': 'onTime',
      '2026-11-09': 'absent',
      '2026-11-10': 'onTime',
      '2026-11-11': 'onTime',
      '2026-11-12': 'onTime',
      '2026-11-14': 'onTime',
      '2026-11-15': 'onTime',
      '2026-11-16': 'late',
      '2026-11-17': 'onTime',
      '2026-11-18': 'onTime',
      '2026-11-19': 'onTime',
      '2026-11-21': 'onTime',
      '2026-11-22': 'excused',
      '2026-11-23': 'onTime',
      '2026-11-24': 'onTime',
      '2026-11-25': 'partial',
      '2026-11-26': 'onTime',
      '2026-11-28': 'onTime',
      '2026-11-29': 'onTime',
      '2026-11-30': 'onTime',
    },
    stats: { rate: 88, minimum: 80, onTime: 21, late: 2, absent: 1, excused: 1 },
  },
}

/** Newest first. */
export const recentSessions: AttendedSession[] = [
  { id: 'r1', title: 'Frontend cohort', date: '2026-12-16', status: 'onTime', firstJoin: '17:58' },
  {
    id: 'r2',
    title: 'Frontend cohort',
    date: '2026-12-15',
    status: 'partial',
    connectedMin: 100,
  },
  { id: 'r3', title: 'Project review', date: '2026-12-14', status: 'onTime', firstJoin: '18:03' },
  {
    id: 'r4',
    title: 'Frontend cohort',
    date: '2026-12-13',
    status: 'late',
    firstJoin: '09:12',
    latenessMin: 2,
    reviewRequested: true,
  },
  { id: 'r5', title: 'Frontend cohort', date: '2026-12-07', status: 'absent' },
]
