import type { AttendanceStatus } from '@/shared/utils/attendance'
import { toAppStatus } from '../schema/attendance.schema'
import type { AttendanceRecordDto } from '../types/attendance.types'

/** Labels: `attendance.record.events.<kind>`. */
type EventKind = 'joined' | 'left' | 'other'

export type TimelineEntry = { id: string; at: string } & (
  | { kind: EventKind }
  | {
      kind: 'corrected'
      status: AttendanceStatus
      previous?: AttendanceStatus
      reason: string
      by: string
    }
)

/** The backend documents no list of event types: one we don't know is still shown, as "other". */
const eventKind = (type: string): EventKind =>
  type === 'joined' || type === 'left' ? type : 'other'

/** What happened, oldest first: connection events and admin corrections together. */
export function toAttendanceTimeline({
  events,
  corrections,
}: AttendanceRecordDto): TimelineEntry[] {
  return [
    ...events.map((event, index) => ({
      id: `event-${index}`,
      at: event.occurred_at,
      kind: eventKind(event.type),
    })),
    ...corrections.map((correction) => ({
      id: correction.id,
      at: correction.created_at,
      kind: 'corrected' as const,
      status: toAppStatus(correction.status),
      previous: correction.before?.status ? toAppStatus(correction.before.status) : undefined,
      reason: correction.reason ?? '',
      by: correction.corrected_by?.name ?? '',
    })),
  ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
}
