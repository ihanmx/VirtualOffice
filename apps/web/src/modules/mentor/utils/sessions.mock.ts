/** MOCK DATA — docs/ui/03-mentor-dashboard/My sessions.png. TODO(api): GET /mentor/sessions?week=. */
import type { MentorSession } from '../types/mentor.types'

export type SessionsWeek = 'thisWeek' | 'nextWeek' | 'past'

const frontend = { title: 'Frontend cohort', place: 'Studio A', color: 'purple' } as const
const officeHours = { title: 'Office hours', place: 'Mentor desks', color: 'pink' } as const
const review = { title: 'Project review', place: 'Focus room', color: 'amber' } as const

export const sessionsByWeek: Record<SessionsWeek, MentorSession[]> = {
  thisWeek: [
    {
      ...frontend,
      id: 's1',
      date: '2026-11-28',
      start: '09:00',
      end: '13:00',
      state: 'done',
      turnout: { kind: 'attended', count: 8, total: 8 },
      hasRecording: true,
    },
    {
      ...officeHours,
      id: 's2',
      date: '2026-11-28',
      start: '14:00',
      end: '16:00',
      state: 'done',
      turnout: { kind: 'joined', count: 3 },
      hasRecording: true,
    },
    {
      ...frontend,
      id: 's3',
      date: '2026-11-29',
      start: '09:00',
      end: '13:00',
      state: 'done',
      turnout: { kind: 'attended', count: 7, total: 8 },
      hasRecording: true,
    },
    {
      ...frontend,
      id: 's4',
      date: '2026-12-01',
      start: '18:00',
      end: '22:00',
      state: 'today',
      turnout: { kind: 'expected', count: 8 },
    },
    {
      ...review,
      id: 's5',
      date: '2026-12-02',
      start: '18:00',
      end: '20:00',
      state: 'upcoming',
      turnout: { kind: 'expected', count: 4 },
    },
    {
      ...frontend,
      id: 's6',
      date: '2026-12-03',
      start: '18:00',
      end: '22:00',
      state: 'upcoming',
      turnout: { kind: 'expected', count: 8 },
    },
  ],
  nextWeek: [
    {
      ...frontend,
      id: 'n1',
      date: '2026-12-05',
      start: '09:00',
      end: '13:00',
      state: 'upcoming',
      turnout: { kind: 'expected', count: 8 },
    },
    {
      ...officeHours,
      id: 'n2',
      date: '2026-12-05',
      start: '14:00',
      end: '16:00',
      state: 'upcoming',
      turnout: { kind: 'expected', count: 5 },
    },
    {
      ...frontend,
      id: 'n3',
      date: '2026-12-08',
      start: '18:00',
      end: '22:00',
      state: 'upcoming',
      turnout: { kind: 'expected', count: 8 },
    },
  ],
  past: [
    {
      ...frontend,
      id: 'p1',
      date: '2026-11-24',
      start: '18:00',
      end: '22:00',
      state: 'done',
      turnout: { kind: 'attended', count: 6, total: 8 },
      hasRecording: true,
    },
    {
      ...review,
      id: 'p2',
      date: '2026-11-25',
      start: '18:00',
      end: '20:00',
      state: 'done',
      turnout: { kind: 'attended', count: 4, total: 4 },
    },
    {
      ...frontend,
      id: 'p3',
      date: '2026-11-26',
      start: '18:00',
      end: '22:00',
      state: 'done',
      turnout: { kind: 'attended', count: 8, total: 8 },
      hasRecording: true,
    },
  ],
}
