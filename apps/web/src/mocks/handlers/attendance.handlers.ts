import { http } from 'msw'
import { mockAccounts } from '../server/accounts'
import { env } from '@/config/env'
import { ATTENDANCE_STATUSES, type AttendanceStatus } from '@/shared/utils/attendance'
import { DEFAULT_POLICY } from '../server/attendance/engine'
import {
  correctAttendance,
  hasJoined,
  LIVE_SESSION_TITLE,
  listAttendance,
  recordEvent,
  today,
} from '../server/attendance/store'
import { reply } from '../server/cors'
import { currentMembership } from '../server/currentUser'
import { mockNotifications } from '../server/notifications'
import { channels, mockRealtime } from '../server/realtime'

/**
 * MOCK BACKEND — attendance endpoints of docs/api/attendance-contract.md.
 * The server stamps every event with its own clock; the body never carries a time.
 */

const api = (path: string) => `${env.apiBaseUrl}${path}`

/** `broadcast(new AttendanceUpdated($date))` on the organization's channel. */
function announce(organizationId: string, now: number): void {
  mockRealtime.publish({
    channel: channels.attendance(organizationId),
    event: 'attendance.updated',
    data: { date: today(organizationId, now) },
  })
}

const adminsOf = (organizationId: string) =>
  mockAccounts.filter((a) =>
    a.memberships.some((m) => m.organizationId === organizationId && m.role === 'org_admin'),
  )

const forbidden = (request: Request) =>
  reply(request, { message: 'You are not a member of this organization.' }, 403)

export const attendanceHandlers = [
  http.post(api('/attendance/join'), ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    const now = Date.now()
    const session = recordEvent(caller.organizationId, caller.account.id, 'join', now)
    if (session) {
      announce(caller.organizationId, now)
      // Lateness alerts (SRS §6.3): to the member, and to the organization's admins.
      if (session.firstJoin && session.countedLatenessMin > 0) {
        const minutes = session.countedLatenessMin
        mockNotifications.notify(
          caller.account.id,
          'attendance.late',
          { session: LIVE_SESSION_TITLE, minutes },
          now,
        )
        for (const admin of adminsOf(caller.organizationId)) {
          mockNotifications.notify(
            admin.id,
            'attendance.member_late',
            { member: caller.account.name, minutes },
            now,
          )
        }
      }
    }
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
    const now = Date.now()
    if (recordEvent(caller.organizationId, caller.account.id, 'leave', now)) {
      announce(caller.organizationId, now)
    }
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
    announce(caller.organizationId, Date.now())
    // Tell the member when they have an account (the live demo rows).
    if (mockAccounts.some((a) => a.id === row.member.id)) {
      mockNotifications.notify(
        row.member.id,
        'attendance.corrected',
        { status: row.status, reason, by: caller.account.name },
        Date.now(),
      )
    }
    return reply(request, { data: row })
  }),
]
