import { http } from 'msw'
import { env } from '@/config/env'
import { ATTENDANCE_STATUSES, type AttendanceStatus } from '@/shared/utils/attendance'
import { DEFAULT_POLICY } from '../server/attendance/engine'
import {
  correctAttendance,
  hasJoined,
  listAttendance,
  recordEvent,
  today,
} from '../server/attendance/store'
import { reply } from '../server/cors'
import { currentMembership } from '../server/currentUser'

/**
 * MOCK BACKEND — attendance endpoints of docs/api/attendance-contract.md.
 * The server stamps every event with its own clock; the body never carries a time.
 */

const api = (path: string) => `${env.apiBaseUrl}${path}`

const forbidden = (request: Request) =>
  reply(request, { message: 'You are not a member of this organization.' }, 403)

export const attendanceHandlers = [
  http.post(api('/attendance/join'), ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    const session = recordEvent(caller.organizationId, caller.account.id, 'join', Date.now())
    return reply(request, {
      data: {
        tracking: session !== null,
        heartbeat_seconds: DEFAULT_POLICY.heartbeatSec,
        session: session && {
          start: new Date(session.start).toISOString(),
          end: new Date(session.end).toISOString(),
        },
      },
    })
  }),

  http.post(api('/attendance/heartbeat'), ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    const now = Date.now()
    // A heartbeat without a join today (e.g. the server restarted the day): ask for a new join.
    if (!hasJoined(caller.organizationId, caller.account.id, now)) {
      return reply(request, { message: 'Join first.', code: 'not_joined' }, 409)
    }
    recordEvent(caller.organizationId, caller.account.id, 'heartbeat', now)
    return reply(request, null, 204)
  }),

  http.post(api('/attendance/leave'), ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    recordEvent(caller.organizationId, caller.account.id, 'leave', Date.now())
    return reply(request, null, 204)
  }),

  http.get(api('/attendance'), ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    // Members see their own rows only; mentors their students; admins everyone (SRS §6.2).
    if (caller.role === 'student' || caller.role === 'guest') return forbidden(request)

    const url = new URL(request.url)
    const now = Date.now()
    const date = url.searchParams.get('date') ?? today(caller.organizationId, now)
    const role = url.searchParams.get('role')
    const team = url.searchParams.get('team')
    const rows = listAttendance(caller.organizationId, date, now).filter(
      (row) =>
        (!role || row.member.role === role) &&
        (!team || row.member.team === team) &&
        (caller.role !== 'mentor' || row.member.role === 'student'),
    )
    return reply(request, { data: rows })
  }),

  http.patch(api('/attendance/:id'), async ({ request, params }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    if (caller.role !== 'org_admin' && caller.role !== 'super_admin') {
      return reply(request, { message: 'Only admins can change attendance.' }, 403)
    }
    const body = (await request.json()) as { status?: string; reason?: string }
    const reason = body.reason?.trim() ?? ''
    const errors: Record<string, string[]> = {}
    if (!ATTENDANCE_STATUSES.includes(body.status as AttendanceStatus)) {
      errors.status = ['Choose a status.']
    }
    if (reason.length < 5) errors.reason = ['A correction needs a reason (at least 5 characters).']
    if (Object.keys(errors).length) {
      return reply(request, { message: 'Some fields are invalid.', errors }, 422)
    }
    const row = correctAttendance(
      caller.organizationId,
      String(params.id),
      { status: body.status as AttendanceStatus, reason, by: caller.account.id, at: Date.now() },
      Date.now(),
    )
    if (!row) return reply(request, { message: 'Attendance record not found.' }, 404)
    return reply(request, { data: row })
  }),
]
