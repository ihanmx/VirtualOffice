import { z } from 'zod'
import { ATTENDANCE_STATUSES } from '@/shared/utils/attendance'

/* ---------- API responses (docs/api/attendance-contract.md) ---------- */

const id = z.union([z.string(), z.number()]).transform(String)

/** `POST /attendance/join` */
export const joinResponseSchema = z.object({
  /** False when there is no scheduled session to count now. */
  tracking: z.boolean(),
  heartbeat_seconds: z.number().int().positive(),
})

/** One `GET /attendance` item: one member in one scheduled session. Times are ISO 8601 UTC. */
export const attendanceDtoSchema = z.object({
  id,
  member: z.object({
    id,
    name: z.string(),
    role: z.enum(['mentor', 'student']),
    team: z.string(),
  }),
  session: z.object({ title: z.string(), start: z.iso.datetime(), end: z.iso.datetime() }),
  first_join: z.iso.datetime().nullable(),
  counted_lateness_min: z.number().int().nonnegative(),
  connected_min: z.number().int().nonnegative(),
  scheduled_min: z.number().int().nonnegative(),
  disconnects: z.number().int().nonnegative(),
  status: z.enum(ATTENDANCE_STATUSES),
  final: z.boolean(),
  correction: z.object({ reason: z.string(), by: z.string(), at: z.iso.datetime() }).nullable(),
})

export const attendanceListSchema = z.array(attendanceDtoSchema)
