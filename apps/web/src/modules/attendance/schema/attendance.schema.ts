import { z } from 'zod'
import type { AttendanceStatus } from '@/shared/utils/attendance'

/* ---------- Backend attendance (docs/api/backend/07-API-REFERENCE.md, "Attendance and reports") ---------- */

export const API_ATTENDANCE_STATUSES = [
  'on_time',
  'late',
  'absent',
  'partial',
  'excused',
  'pending_review',
] as const
export type ApiAttendanceStatus = (typeof API_ATTENDANCE_STATUSES)[number]

const TO_APP: Record<ApiAttendanceStatus, AttendanceStatus> = {
  on_time: 'onTime',
  late: 'late',
  absent: 'absent',
  partial: 'partial',
  excused: 'excused',
  pending_review: 'pending',
}

/** Backend status → the app's status key (labels: `attendance.status.<key>`). */
export const toAppStatus = (status: ApiAttendanceStatus): AttendanceStatus => TO_APP[status]

/** App status → backend status (corrections cannot set `pending_review`). */
export function toApiStatus(status: AttendanceStatus): ApiAttendanceStatus {
  const entry = Object.entries(TO_APP).find(([, app]) => app === status)
  return (entry?.[0] ?? 'absent') as ApiAttendanceStatus
}

const seconds = z
  .number()
  .nullish()
  .transform((value) => value ?? 0)

/** One `GET /orgs/{org}/attendance` row: one member in one scheduled session (times UTC). */
export const attendanceDtoSchema = z.object({
  scheduled_session_id: z.string(),
  /** Missing until the member has an attendance record for the session. */
  attendance_session_id: z.string().nullish(),
  membership: z.object({
    id: z.string(),
    name: z.string(),
    role: z.enum(['admin', 'mentor', 'student']),
    phone: z.string().nullish(),
  }),
  schedule_name: z.string().nullish(),
  local_date: z.string(),
  starts_at: z.string(),
  ends_at: z.string(),
  timezone: z.string().nullish(),
  status: z.enum(API_ATTENDANCE_STATUSES),
  counted_late_seconds: seconds,
  connected_seconds: seconds,
  early_leave_seconds: seconds,
  disconnect_count: seconds,
  first_join_at: z.string().nullish(),
  last_leave_at: z.string().nullish(),
  finalized: z.boolean().default(true),
  corrected: z.boolean().default(false),
})

/** `GET /orgs/{org}/attendance/{id}`: one record with its connection events and corrections. */
export const attendanceRecordSchema = z.object({
  id: z.string(),
  scheduled_session: z.object({ starts_at: z.string(), ends_at: z.string() }),
  status: z.enum(API_ATTENDANCE_STATUSES),
  counted_late_seconds: seconds,
  connected_seconds: seconds,
  /** Null while the result can still change. */
  finalized_at: z.string().nullish(),
  corrections: z
    .array(
      z.object({
        id: z.string(),
        status: z.enum(API_ATTENDANCE_STATUSES),
        reason: z.string().nullish(),
        before: z.object({ status: z.enum(API_ATTENDANCE_STATUSES).nullish() }).nullish(),
        corrected_by: z.object({ name: z.string().nullish() }).nullish(),
        created_at: z.string(),
      }),
    )
    .default([]),
  /** Documented as a string; the API sends a list (checked 2026-12-23: "joined" and "left"). */
  events: z.array(z.object({ type: z.string(), occurred_at: z.string() })).default([]),
})

/** Outcome counts and times (dashboard totals / days, summary rows). */
export const attendanceStatsSchema = z.object({
  expected: z.number(),
  on_time: z.number(),
  late: z.number(),
  absent: z.number(),
  partial: z.number(),
  excused: z.number(),
  pending_review: z.number(),
  upcoming: z.number().default(0),
  attended: z.number(),
  punctual: z.number(),
  avg_counted_late_seconds: seconds,
  connected_seconds: seconds,
  scheduled_seconds: seconds,
  early_departures: z.number().default(0),
  repeated_disconnects: z.number().default(0),
  /** 0–1; null when nothing was expected. */
  punctuality_rate: z.number().nullish(),
  attendance_rate: z.number().nullish(),
})

/** `GET /orgs/{org}/attendance/dashboard?from&to`. */
export const dashboardSchema = z.object({
  from: z.string(),
  to: z.string(),
  totals: attendanceStatsSchema,
  teams: z
    .array(
      attendanceStatsSchema.partial().extend({
        team: z.object({ id: z.string(), name: z.string() }).nullish(),
        name: z.string().nullish(),
      }),
    )
    .default([]),
  days: z.array(attendanceStatsSchema.extend({ date: z.string() })).default([]),
})

/** One `GET /orgs/{org}/attendance/summary` row: a member's totals (per `period` bucket if set). */
export const summaryRowSchema = attendanceStatsSchema.extend({
  membership: z.object({
    id: z.string(),
    name: z.string(),
    role: z.enum(['admin', 'mentor', 'student']),
  }),
  period: z.string().nullish(),
})

/** One `GET /orgs/{org}/correction-requests` item (attendance review request). */
export const correctionRequestSchema = z.object({
  id: z.string(),
  status: z.enum(['pending', 'applied', 'dismissed']),
  reason: z.string().nullish(),
  requested_by: z.object({ id: z.string(), name: z.string() }).nullish(),
  attendance: z.object({
    id: z.string(),
    membership: z.object({ id: z.string(), name: z.string() }),
    schedule_name: z.string().nullish(),
    local_date: z.string(),
    starts_at: z.string(),
    status: z.enum(API_ATTENDANCE_STATUSES),
  }),
  created_at: z.string().nullish(),
})

/** `POST /orgs/{org}/presence`: how often to send a heartbeat. */
export const presenceResponseSchema = z.object({
  heartbeat_seconds: z.number().int().positive(),
  timeout_seconds: z.number().int().positive().optional(),
})
