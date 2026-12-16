/** MOCK DATA — UI stage only (docs/ui/02-admin-dashboard/Reports.png). */
import type { MemberReport, ReportData, ReportPeriod } from '../types/admin.types'

/** Monthly totals per member; shorter periods are scaled down from these. */
const MONTHLY_MEMBERS: MemberReport[] = [
  {
    id: 'r1',
    name: 'Omar Haddad',
    tone: 'purple',
    role: 'mentor',
    team: 'frontend',
    sessionsAttended: 20,
    sessionsScheduled: 20,
    punctuality: 98,
    avgLatenessMin: 0,
    connectedHours: 76,
    scheduledHours: 80,
    leftEarly: 0,
  },
  {
    id: 'r2',
    name: 'Sara Nabil',
    tone: 'blue',
    role: 'student',
    team: 'frontend',
    sessionsAttended: 19,
    sessionsScheduled: 20,
    punctuality: 91,
    avgLatenessMin: 3,
    connectedHours: 74,
    scheduledHours: 80,
    leftEarly: 1,
  },
  {
    id: 'r3',
    name: 'Youssef Kamal',
    tone: 'cyan',
    role: 'student',
    team: 'backend',
    sessionsAttended: 18,
    sessionsScheduled: 20,
    punctuality: 84,
    avgLatenessMin: 6,
    connectedHours: 72,
    scheduledHours: 80,
    leftEarly: 2,
  },
  {
    id: 'r4',
    name: 'Laila Mansour',
    tone: 'brown',
    role: 'mentor',
    team: 'uiux',
    sessionsAttended: 17,
    sessionsScheduled: 20,
    punctuality: 77,
    avgLatenessMin: 0,
    connectedHours: 70,
    scheduledHours: 80,
    leftEarly: 0,
  },
  {
    id: 'r5',
    name: 'Karim Saeed',
    tone: 'red',
    role: 'student',
    team: 'backend',
    sessionsAttended: 20,
    sessionsScheduled: 20,
    punctuality: 92,
    avgLatenessMin: 3,
    connectedHours: 68,
    scheduledHours: 80,
    leftEarly: 1,
  },
  {
    id: 'r6',
    name: 'Nour Hassan',
    tone: 'green',
    role: 'student',
    team: 'uiux',
    sessionsAttended: 19,
    sessionsScheduled: 20,
    punctuality: 85,
    avgLatenessMin: 6,
    connectedHours: 66,
    scheduledHours: 80,
    leftEarly: 2,
  },
  {
    id: 'r7',
    name: 'Hany Fathy',
    tone: 'teal',
    role: 'mentor',
    team: 'backend',
    sessionsAttended: 18,
    sessionsScheduled: 20,
    punctuality: 78,
    avgLatenessMin: 0,
    connectedHours: 64,
    scheduledHours: 80,
    leftEarly: 0,
  },
  {
    id: 'r8',
    name: 'Mariam Tarek',
    tone: 'purple',
    role: 'student',
    team: 'frontend',
    sessionsAttended: 17,
    sessionsScheduled: 20,
    punctuality: 93,
    avgLatenessMin: 3,
    connectedHours: 76,
    scheduledHours: 80,
    leftEarly: 1,
  },
  {
    id: 'r9',
    name: 'Ahmed Samir',
    tone: 'navy',
    role: 'student',
    team: 'backend',
    sessionsAttended: 20,
    sessionsScheduled: 20,
    punctuality: 86,
    avgLatenessMin: 6,
    connectedHours: 74,
    scheduledHours: 80,
    leftEarly: 2,
  },
  {
    id: 'r10',
    name: 'Farida Aly',
    tone: 'brown',
    role: 'student',
    team: 'uiux',
    sessionsAttended: 19,
    sessionsScheduled: 20,
    punctuality: 79,
    avgLatenessMin: 0,
    connectedHours: 72,
    scheduledHours: 80,
    leftEarly: 0,
  },
]

/** Divider applied to sessions / hours per period (monthly = 20 working days). */
const SCALE: Record<ReportPeriod, number> = { daily: 20, weekly: 4, monthly: 1 }

const BUCKETS: Record<ReportPeriod, string[]> = {
  daily: ['9 AM', '11 AM', '1 PM', '3 PM', '5 PM', '7 PM'],
  weekly: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
  monthly: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
}

const HOURS = [
  [72, 78],
  [82, 88],
  [76, 78],
  [80, 88],
  [70, 78],
  [74, 78],
]
const PUNCTUALITY = [96, 93, 94, 90, 91, 87, 88, 83, 84, 79, 80, 76]

export function reportFor(period: ReportPeriod): ReportData {
  const scale = SCALE[period]
  const buckets = BUCKETS[period]
  return {
    hours: buckets.map((label, index) => {
      const [connected = 0, scheduled = 0] = HOURS[index] ?? []
      return {
        label,
        scheduled: Math.round(scheduled / scale),
        connected: Math.round(connected / scale),
      }
    }),
    punctuality: PUNCTUALITY.map((value, index) => ({ label: String(index + 1), value })),
    members: MONTHLY_MEMBERS.map((member) => ({
      ...member,
      sessionsAttended: Math.max(1, Math.round(member.sessionsAttended / scale)),
      sessionsScheduled: Math.max(1, Math.round(member.sessionsScheduled / scale)),
      connectedHours: Math.round(member.connectedHours / scale),
      scheduledHours: Math.round(member.scheduledHours / scale),
      leftEarly: Math.round(member.leftEarly / scale),
    })),
  }
}
