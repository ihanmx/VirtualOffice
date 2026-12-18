import type { z } from 'zod'
import type { MemberRole } from '@/shared/types/attendance'
import type { AttendanceStatus } from '@/shared/utils/attendance'
import type { attendanceDtoSchema, joinResponseSchema } from '../schema/attendance.schema'

export type AttendanceDto = z.infer<typeof attendanceDtoSchema>
export type JoinResponse = z.infer<typeof joinResponseSchema>

/** `GET /attendance` filters. `date` is "YYYY-MM-DD" in the organization's time zone. */
export interface AttendanceFilters {
  date?: string
  role?: MemberRole
  team?: string
}

/** `PATCH /attendance/{id}` — an admin correction, always with a reason (SRS §5.2). */
export interface AttendanceCorrectionRequest {
  status: AttendanceStatus
  reason: string
}

/**
 * What the attendance tracker is doing in this tab:
 * waiting = another tab of this browser is counting; notScheduled = no session to count now.
 */
export type TrackerStatus =
  'idle' | 'waiting' | 'joining' | 'counting' | 'notScheduled' | 'offline' | 'stopped'
