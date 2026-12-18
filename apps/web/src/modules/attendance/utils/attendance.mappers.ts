import type { AttendanceRecord } from '@/shared/types/attendance'
import type { AttendanceDto } from '../types/attendance.types'

/**
 * API item → table row. Times arrive in UTC and are shown in the organization's time zone, in the
 * user's language (SRS §5.3), e.g. "6:07 PM" / "٦:٠٧ م".
 */
export function toAttendanceRecord<Team extends string = string>(
  dto: AttendanceDto,
  { locale, timeZone }: { locale: string; timeZone: string },
): AttendanceRecord<Team> {
  const clock = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone })
  return {
    id: dto.id,
    name: dto.member.name,
    role: dto.member.role,
    team: dto.member.team as Team,
    scheduledStart: clock.format(new Date(dto.session.start)),
    scheduledEnd: clock.format(new Date(dto.session.end)),
    firstJoin: dto.first_join ? clock.format(new Date(dto.first_join)) : undefined,
    latenessMin: dto.counted_lateness_min,
    connectedMin: dto.connected_min,
    scheduledMin: dto.scheduled_min,
    disconnects: dto.disconnects,
    status: dto.status,
    final: dto.final,
    correction: dto.correction
      ? { reason: dto.correction.reason, by: dto.correction.by }
      : undefined,
  }
}
