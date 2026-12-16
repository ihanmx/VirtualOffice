/**
 * MOCK DATA — UI stage only. Replace with API queries when the backend is connected.
 * Names, phones and numbers are samples shown in docs/ui/02-admin-dashboard.
 */
import type {
  CallParticipant,
  ContactRow,
  DayFilter,
  LiveMember,
  OnlineMember,
  OverviewStats,
  ReviewItem,
  TeamFilter,
  TeamScore,
} from '../types/admin.types'

const stats: Record<TeamFilter, OverviewStats> = {
  all: {
    present: 11,
    expected: 14,
    onTime: 6,
    onTimeTrend: 6,
    late: 4,
    lateTrend: 1,
    absent: 1,
    pending: 1,
  },
  frontend: {
    present: 5,
    expected: 6,
    onTime: 3,
    onTimeTrend: 4,
    late: 2,
    lateTrend: 1,
    absent: 1,
    pending: 0,
  },
  backend: {
    present: 4,
    expected: 5,
    onTime: 2,
    onTimeTrend: 2,
    late: 2,
    lateTrend: 0,
    absent: 0,
    pending: 1,
  },
  uiux: {
    present: 2,
    expected: 3,
    onTime: 1,
    onTimeTrend: 0,
    late: 0,
    lateTrend: 0,
    absent: 0,
    pending: 0,
  },
}

export const adminMock = {
  user: { name: 'Sara Al-Amri', role: 'Admin' },
  greetingName: 'Mona',
  organization: { name: 'Mentorship HQ', timezone: 'Asia/Riyadh' },
  driveFolder: 'Cirvo Recordings / Mentorship HQ',
  unreadMessages: 3,
  pendingReviews: 4,
  notifications: 2,
  stats,
  attendanceByDate: {
    today: {
      late: [{ name: 'Karim Saeed', phone: '+1 202 555 0104', tone: 'pastel' }] as ContactRow[],
      absent: [{ name: 'Salma Reda', phone: '+1 202 555 0105', tone: 'pastel' }] as ContactRow[],
    },
    yesterday: {
      late: [
        { name: 'Dina Fouad', phone: '+1 202 555 0111', tone: 'pastel' },
        { name: 'Omar Haddad', phone: '+1 202 555 0112', tone: 'pastel' },
      ] as ContactRow[],
      absent: [] as ContactRow[],
    },
  } satisfies Record<DayFilter, { late: ContactRow[]; absent: ContactRow[] }>,
  /** Last 14 days: [on time, late, absent] (people per day). */
  punctuality: [
    [10, 2, 1],
    [11, 2, 1],
    [9, 2, 1],
    [11, 2, 0],
    [10, 2, 1],
    [10, 2, 1],
    [11, 2, 0],
    [10, 2, 1],
    [9, 2, 1],
    [11, 2, 0],
    [11, 2, 1],
    [10, 2, 1],
    [11, 2, 0],
    [10, 2, 1],
  ],
  review: [
    {
      name: 'Laila Mansour',
      tone: 'brown',
      status: 'pending',
      detail: 'Reconnected 4 times · 2h 30m confirmed',
    },
    { name: 'Dina Fouad', tone: 'purple', status: 'partial', detail: 'Left 1h 40m early' },
    {
      name: 'Karim Saeed',
      tone: 'red',
      status: 'late',
      detail: 'Joined 15 min late, asked for correction',
    },
    {
      name: 'Salma Reda',
      tone: 'green',
      status: 'absent',
      detail: 'No join yet · window ends 10:30 PM',
    },
  ] as ReviewItem[],
  live: [
    { name: 'Omar Haddad', tone: 'purple', place: 'Studio A', state: 'conversation' },
    { name: 'Sara Nabil', tone: 'blue', place: 'Mentor desks', state: 'available' },
    { name: 'Youssef Kamal', tone: 'cyan', place: 'Lounge', state: 'available' },
    { name: 'Nour Hassan', tone: 'green', place: 'Lobby', state: 'conversation' },
    { name: 'Hany Fathy', tone: 'teal', place: 'Studio A', state: 'available' },
    { name: 'Farida Aly', tone: 'brown', place: 'Mentor desks', state: 'available' },
  ] as LiveMember[],
  teamsCompared: [
    { team: 'Frontend', punctual: 94, color: 'bg-brand-from' },
    { team: 'Backend', punctual: 87, color: 'bg-brand-to' },
    { team: 'UI/UX', punctual: 91, color: 'bg-brand-via' },
  ] as TeamScore[],
  office: {
    name: 'Masar HQ',
    currentRoom: 'Lobby',
    onlineCount: 14,
    online: [
      { name: 'Omar Haddad', tone: 'purple', place: 'Studio A' },
      { name: 'Laila Mansour', tone: 'brown', place: 'Studio A' },
      { name: 'Karim Saeed', tone: 'red', place: 'Studio A' },
      { name: 'Nour Hassan', tone: 'teal', place: 'Studio A' },
      { name: 'Ahmed Samir', tone: 'brown', place: 'Lounge' },
      { name: 'Farida Aly', tone: 'navy', place: 'Lounge' },
      { name: 'Hany Fathy', tone: 'cyan', place: 'Mentor desks' },
      { name: 'Dina Fouad', tone: 'blue', place: 'Focus room' },
    ] as OnlineMember[],
    call: [
      { name: 'Mona Adel', isYou: true, gradient: 'bg-linear-to-br from-brand-via to-brand-night' },
      { name: 'Tamer Gad', gradient: 'bg-linear-to-br from-success to-brand-night' },
    ] as CallParticipant[],
    rooms: ['Lobby', 'Studio A', 'Lounge', 'Mentor desks', 'Focus room'],
  },
}
