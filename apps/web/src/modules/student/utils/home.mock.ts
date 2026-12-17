/** MOCK DATA — docs/ui/04-student-dashboard/Home (1).png. TODO(api): GET /me/today. */
import type { Recording } from '@/shared/types/recordings'
import type { DaySession } from '@/shared/types/schedule'
import type { MentorNote, StudentHomeStats, StudentNextSession } from '../types/student.types'

export const cohort = { name: 'Frontend', mentor: 'Omar Haddad' }

export const nextSession: StudentNextSession = {
  title: 'Frontend cohort',
  start: '18:00',
  end: '22:00',
  place: 'Studio A',
  mentor: 'Omar Haddad',
  startsInMin: 25,
  graceMin: 10,
}

export const homeStats: StudentHomeStats = {
  attendanceRate: 92,
  minimum: 80,
  timesLateThisMonth: 2,
  connectedHours: 71,
  scheduledHours: 76,
  sessionsLeftThisWeek: 3,
}

export const todaySessions: DaySession[] = [
  {
    id: 'today-1',
    title: 'Frontend cohort',
    start: '18:00',
    end: '22:00',
    place: 'Studio A',
    color: 'purple',
    state: 'next',
  },
]

export const mentorNote: MentorNote = {
  author: 'Omar Haddad',
  tone: 'purple',
  postedHoursAgo: 2,
  body: 'Today we’ll review the dashboard project. Have the screen you’ll present ready before 6.',
}

/** Latest uploaded recordings of the student's sessions. */
export const newRecordings: Recording[] = [
  {
    id: 'rec-1',
    title: 'Frontend cohort',
    date: '2026-12-16',
    host: 'Omar Haddad',
    durationMin: 240,
    sizeBytes: 2_100_000_000,
    upload: { state: 'uploaded' },
    driveUrl: 'https://drive.google.com/',
  },
  {
    id: 'rec-2',
    title: 'Frontend cohort',
    date: '2026-12-15',
    host: 'Omar Haddad',
    durationMin: 230,
    sizeBytes: 1_950_000_000,
    upload: { state: 'uploaded' },
    driveUrl: 'https://drive.google.com/',
  },
]
