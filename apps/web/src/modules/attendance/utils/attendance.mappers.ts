import type { AttendanceRecord } from '@/shared/types/attendance'
import { toAppStatus } from '../schema/attendance.schema'
import type { AttendanceDto } from '../types/attendance.types'

export const minutes = (seconds: number) => Math.round(seconds / 60)

/**
 * API row → table row. Times arrive in UTC and are shown in the organization's time zone, in the
 * user's language (SRS §5.3), e.g. "6:07 PM" / "٦:٠٧ م". `team` comes from the caller (the row
 * has none); `id` is the attendance record when there is one (needed for corrections).
 */
export function toAttendanceRecord<Team extends string = string>(
  dto: AttendanceDto,
  { locale, timeZone, team }: { locale: string; timeZone: string; team?: Team },
): AttendanceRecord<Team> {
  const clock = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone })
  const start = new Date(dto.starts_at)
  const end = new Date(dto.ends_at)
  return {
    id: dto.attendance_session_id ?? `${dto.scheduled_session_id}:${dto.membership.id}`,
    attendanceId: dto.attendance_session_id ?? undefined,
    memberId: dto.membership.id,
    name: dto.membership.name,
    role: dto.membership.role === 'student' ? 'student' : 'mentor',
    team: (team ?? '') as Team,
    scheduledStart: clock.format(start),
    scheduledEnd: clock.format(end),
    firstJoin: dto.first_join_at ? clock.format(new Date(dto.first_join_at)) : undefined,
    latenessMin: minutes(dto.counted_late_seconds),
    connectedMin: minutes(dto.connected_seconds),
    scheduledMin: Math.max(0, Math.round((end.getTime() - start.getTime()) / 60_000)),
    disconnects: dto.disconnect_count,
    status: toAppStatus(dto.status),
    final: dto.finalized,
    // The list says only whether a record was corrected; the reason is on the record itself.
    correction: dto.corrected ? { reason: '', by: '' } : undefined,
  }
}
