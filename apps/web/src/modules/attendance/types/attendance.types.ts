import type { z } from 'zod'
import type { AttendanceStatus } from '@/shared/utils/attendance'
import type {
  attendanceDtoSchema,
  attendanceRecordSchema,
  attendanceStatsSchema,
  correctionRequestSchema,
  dashboardSchema,
  summaryRowSchema,
} from '../schema/attendance.schema'

export type AttendanceDto = z.infer<typeof attendanceDtoSchema>
export type AttendanceRecordDto = z.infer<typeof attendanceRecordSchema>
export type AttendanceStats = z.infer<typeof attendanceStatsSchema>
export type AttendanceDashboard = z.infer<typeof dashboardSchema>
export type AttendanceSummaryRow = z.infer<typeof summaryRowSchema>
export type CorrectionRequestDto = z.infer<typeof correctionRequestSchema>

/** What the tracker needs from a join: whether to count, and the heartbeat interval. */
export interface JoinResponse {
  tracking: boolean
  heartbeat_seconds: number
}

/** A date range, "YYYY-MM-DD" in the organization's time zone (max 62 days for the list). */
export interface AttendanceFilters {
  from: string
  to: string
}

/** An admin correction, always with a reason (SRS §5.2). */
export interface AttendanceCorrectionRequest {
  status: AttendanceStatus
  reason: string
  /** Counted lateness for `late`. */
  latenessMin?: number
}

/**
 * What the attendance tracker is doing in this tab:
 * waiting = another tab of this browser is counting; notScheduled = no session to count now.
 */
export type TrackerStatus =
  'idle' | 'waiting' | 'joining' | 'counting' | 'notScheduled' | 'offline' | 'stopped'
