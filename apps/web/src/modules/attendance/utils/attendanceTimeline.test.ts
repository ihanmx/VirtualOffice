import { expect, it } from 'vitest'
import { attendanceRecordSchema } from '../schema/attendance.schema'
import { toAttendanceTimeline } from './attendanceTimeline'

it('puts joins, leaves and corrections in the order they happened', () => {
  // The shape the API really sends.
  const record = attendanceRecordSchema.parse({
    id: 'a1',
    scheduled_session: { starts_at: '2026-12-20T20:54:00Z', ends_at: '2026-12-20T21:31:00Z' },
    status: 'on_time',
    counted_late_seconds: 0,
    connected_seconds: 565,
    finalized_at: null,
    corrections: [
      {
        id: 'c1',
        status: 'on_time',
        reason: 'Internet problem',
        before: { status: 'late', counted_late_seconds: 71 },
        corrected_by: { id: 'u1', name: 'Mona' },
        created_at: '2026-12-20T21:01:28.000000Z',
      },
    ],
    events: [
      { type: 'joined', occurred_at: '2026-12-20T20:57:11.000000Z', connection_id: 'x' },
      { type: 'left', occurred_at: '2026-12-20T21:30:28.000000Z', connection_id: 'x' },
      { type: 'something_new', occurred_at: '2026-12-20T20:58:57.000000Z', connection_id: 'x' },
    ],
  })

  const timeline = toAttendanceTimeline(record)

  expect(timeline.map((entry) => entry.kind)).toEqual(['joined', 'other', 'corrected', 'left'])
  expect(timeline[2]).toMatchObject({
    status: 'onTime',
    previous: 'late',
    reason: 'Internet problem',
    by: 'Mona',
  })
})
