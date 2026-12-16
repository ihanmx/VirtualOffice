/** MOCK DATA — UI stage only (docs/ui/02-admin-dashboard/Audit log.png). TODO(api): GET /audit-log. */
import { setHours, setMinutes, subDays } from 'date-fns'
import type { AuditEntry } from '../types/admin.types'

/** Today (or `daysAgo`) at "HH:mm", so the mock always reads "6:42 PM" / "Yesterday". */
const at = (time: string, daysAgo = 0) => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number)
  return setMinutes(setHours(subDays(new Date(), daysAgo), hours), minutes)
}

export const auditLog: AuditEntry[] = [
  {
    id: 'au1',
    action: 'attendanceEdited',
    params: { actor: 'Mona Adel', target: 'Youssef Kamal' },
    at: at('18:42'),
    reason: 'internet outage, ticket #4471',
    change: { from: 'late', to: 'excused', labelPrefix: 'attendance.status' },
  },
  {
    id: 'au2',
    action: 'recordingStarted',
    params: { actor: 'Hany Fathy', room: 'Studio A' },
    at: at('17:10'),
  },
  {
    id: 'au3',
    action: 'scheduleChanged',
    params: { actor: 'Mona Adel', schedule: 'Frontend' },
    at: at('15:03'),
    change: { from: '18:00–22:00', to: '17:30–21:30' },
  },
  { id: 'au4', action: 'driveReconnected', params: { actor: 'Mona Adel' }, at: at('12:20') },
  {
    id: 'au5',
    action: 'promoted',
    params: { target: 'Laila Mansour' },
    at: at('09:01'),
    change: { from: 'student', to: 'mentor', labelPrefix: 'admin.roles' },
  },
  {
    id: 'au6',
    action: 'linkExpired',
    params: { url: 'cirvo.app/g/nov-demo' },
    at: at('23:59', 1),
  },
  {
    id: 'au7',
    action: 'sessionsRevoked',
    params: { actor: 'Mona Adel', target: 'Ziad Morsi' },
    at: at('16:30', 1),
    reason: 'phone changed',
  },
]
