/** MOCK DATA — docs/ui/03-mentor-dashboard/Home.png. TODO(api): GET /mentor/today. */
import type {
  FollowUpStudent,
  MentorSession,
  MentorStats,
  NextSession,
} from '../types/mentor.types'

export const cohort = { name: 'Frontend', students: 8 }

export const nextSession: NextSession = {
  title: 'Frontend cohort',
  start: '18:00',
  end: '22:00',
  place: 'Studio A',
  startsInMin: 25,
  expected: 8,
  graceMin: 10,
}

export const mentorStats: MentorStats = {
  presentNow: 5,
  students: 8,
  lateToday: 2,
  myAttendance: 96,
  minimumAttendance: 80,
  weekRecordings: 3,
}

export const todaySessions: MentorSession[] = [
  {
    id: 'today-1',
    title: 'Office hours',
    date: '2026-12-01',
    start: '14:00',
    end: '16:00',
    place: 'Mentor desks',
    color: 'pink',
    state: 'done',
    turnout: { kind: 'joined', count: 3 },
  },
  {
    id: 'today-2',
    title: 'Frontend cohort',
    date: '2026-12-01',
    start: '18:00',
    end: '22:00',
    place: 'Studio A',
    color: 'purple',
    state: 'next',
    turnout: { kind: 'expected', count: 8 },
  },
]

export const followUps: FollowUpStudent[] = [
  { id: 'sn', name: 'Sara Nabil', tone: 'blue', reason: 'late', lateMin: 12, times: 2 },
  { id: 'zm', name: 'Ziad Morsy', tone: 'navy', reason: 'belowMinimum', percent: 74 },
  { id: 'mt', name: 'Mariam Tarek', tone: 'purple', reason: 'underReview', date: '2026-11-28' },
]
