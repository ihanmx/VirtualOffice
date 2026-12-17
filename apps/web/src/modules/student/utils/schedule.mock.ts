/** MOCK DATA — docs/ui/04-student-dashboard/My schedules.png. TODO(api): GET /me/schedule?week=. */
import type { WeeklySession } from '@/shared/types/schedule'
import type { ScheduleWeek } from '../types/student.types'

// daysOfWeek: 0 = Sunday … 6 = Saturday.
const frontendMornings: WeeklySession = {
  id: 'fe-am',
  title: 'Frontend cohort',
  daysOfWeek: [6, 0],
  startTime: '09:00',
  endTime: '13:00',
  graceMin: 10,
  color: 'purple',
}

const frontendEvenings: WeeklySession = {
  id: 'fe-pm',
  title: 'Frontend cohort',
  daysOfWeek: [2, 4],
  startTime: '18:00',
  endTime: '22:00',
  graceMin: 10,
  color: 'purple',
}

const officeHours: WeeklySession = {
  id: 'office-hours',
  title: 'Office hours (optional)',
  daysOfWeek: [6],
  startTime: '14:00',
  endTime: '16:00',
  graceMin: 0,
  color: 'pink',
}

const projectReview: WeeklySession = {
  id: 'project-review',
  title: 'Project review',
  daysOfWeek: [3],
  startTime: '18:00',
  endTime: '20:00',
  graceMin: 10,
  color: 'amber',
}

export const scheduleByWeek: Record<ScheduleWeek, WeeklySession[]> = {
  thisWeek: [frontendMornings, officeHours, frontendEvenings, projectReview],
  nextWeek: [frontendMornings, officeHours, frontendEvenings],
}
