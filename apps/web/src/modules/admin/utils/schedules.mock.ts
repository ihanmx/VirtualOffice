/** MOCK DATA — UI stage only (docs/ui/02-admin-dashboard/Schedules.png). */
import type { CalendarClosure } from '@/shared/types/schedule'
import type { ScheduleSession } from '../types/admin.types'

export const ORGANIZATION_TIMEZONE = 'Africa/Cairo'

export const TIMEZONES = [
  'Africa/Cairo',
  'Asia/Riyadh',
  'Asia/Dubai',
  'Asia/Kuwait',
  'Asia/Qatar',
  'Asia/Bahrain',
  'Asia/Muscat',
  'Asia/Amman',
  'Europe/London',
  'UTC',
]

export const scheduleSessions: ScheduleSession[] = [
  {
    id: 's1',
    title: 'Frontend cohort',
    audience: 'students',
    daysOfWeek: [6, 0],
    startTime: '09:00',
    endTime: '13:00',
    graceMin: 10,
    color: 'purple',
  },
  {
    id: 's2',
    title: 'Backend cohort',
    audience: 'students',
    daysOfWeek: [1, 2],
    startTime: '10:00',
    endTime: '14:00',
    graceMin: 10,
    color: 'blue',
  },
  {
    id: 's3',
    title: 'UI/UX studio',
    audience: 'students',
    daysOfWeek: [0, 3],
    startTime: '13:00',
    endTime: '17:00',
    graceMin: 10,
    color: 'teal',
  },
  {
    id: 's4',
    title: 'Omar, office hours',
    audience: 'mentors',
    daysOfWeek: [6],
    startTime: '14:00',
    endTime: '16:00',
    graceMin: 10,
    color: 'pink',
  },
  {
    id: 's5',
    title: 'Hany, office hours',
    audience: 'mentors',
    daysOfWeek: [1],
    startTime: '15:00',
    endTime: '17:00',
    graceMin: 10,
    color: 'pink',
  },
  {
    id: 's6',
    title: 'Laila, review',
    audience: 'mentors',
    daysOfWeek: [4],
    startTime: '11:00',
    endTime: '13:00',
    graceMin: 10,
    color: 'pink',
  },
  {
    id: 's7',
    title: 'Extra session',
    audience: 'students',
    daysOfWeek: [2],
    startTime: '16:00',
    endTime: '17:30',
    graceMin: 10,
    color: 'amber',
  },
  {
    id: 's8',
    title: 'Evening track',
    audience: 'students',
    daysOfWeek: [2, 3],
    startTime: '18:00',
    endTime: '22:00',
    graceMin: 10,
    color: 'purple',
  },
]

export const scheduleClosures: CalendarClosure[] = [
  { id: 'c1', title: 'Public holiday', daysOfWeek: [4], startTime: '14:00', endTime: '17:00' },
]
