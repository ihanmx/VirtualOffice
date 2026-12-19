import { http } from 'msw'
import { env } from '@/config/env'
import { mockAccounts } from '../server/accounts'
import { reply } from '../server/cors'
import { currentMembership } from '../server/currentUser'
import { mockNotifications } from '../server/notifications'
import { channels, mockRealtime } from '../server/realtime'
import {
  nextRecordingId,
  toRecordingDto,
  withRecordings,
  type FailureListener,
} from '../server/recordings'

/**
 * MOCK BACKEND — recordings + Google Drive (docs/api/recordings-contract.md). Start/stop also tell
 * the local world server (apps/world) so everyone in that room sees the recording notice, the way
 * Laravel will through the world's internal API.
 */
const WORLD_INTERNAL = 'http://localhost:4001'
const DEV_INTERNAL_SECRET = 'cirvo-world-internal-dev-secret'

const api = (path: string) => `${env.apiBaseUrl}${path}`
const RECORDERS = new Set(['org_admin', 'super_admin', 'mentor'])
const ADMINS = new Set(['org_admin', 'super_admin'])

const forbidden = (request: Request, message = 'You are not a member of this organization.') =>
  reply(request, { message }, 403)

function announce(organizationId: string): void {
  mockRealtime.publish({
    channel: channels.recordings(organizationId),
    event: 'recording.updated',
    data: {},
  })
}

/** Failed upload → admins get an actionable alert (SRS §8.4, §13.3). */
const alertAdmins: FailureListener = (organizationId, recording) => {
  for (const admin of mockAccounts.filter((a) =>
    a.memberships.some((m) => m.organizationId === organizationId && ADMINS.has(m.role)),
  )) {
    mockNotifications.notify(
      admin.id,
      'recording.upload_failed',
      { recording: recording.title },
      Date.now(),
    )
  }
}

function notifyWorld(organizationId: string, id: string, body?: { room: string; by: string }) {
  void fetch(
    `${WORLD_INTERNAL}/offices/${encodeURIComponent(organizationId)}/recordings/${encodeURIComponent(id)}`,
    {
      method: body ? 'PUT' : 'DELETE',
      headers: {
        Authorization: `Bearer ${DEV_INTERNAL_SECRET}`,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    },
  ).catch(() => undefined)
}

export const recordingsHandlers = [
  http.get(api('/recordings'), ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    const now = Date.now()
    const data = withRecordings(caller.organizationId, now, alertAdmins, (org) =>
      [...org.recordings]
        .sort((a, b) => b.startedAt - a.startedAt)
        .map((recording) => toRecordingDto(recording, now)),
    )
    return reply(request, { data })
  }),

  http.post(api('/recordings'), async ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    if (!RECORDERS.has(caller.role)) {
      return forbidden(request, 'Only admins and mentors can record.')
    }
    const body = (await request.json().catch(() => ({}))) as { room?: string; room_name?: string }
    const room = typeof body.room === 'string' ? body.room.slice(0, 64) : ''
    const now = Date.now()
    const result = withRecordings(caller.organizationId, now, alertAdmins, (org, db) => {
      if (org.recordings.some((r) => r.state === 'recording' && r.room === room)) return null
      const { id, transient } = nextRecordingId(db)
      const recording = {
        id,
        title: body.room_name?.trim().slice(0, 80) || 'Office',
        host: caller.account.name,
        hostId: caller.account.id,
        room,
        startedAt: now,
        state: 'recording' as const,
        progress: 0,
        attempt: 0,
        since: now,
        from: 0,
        transient,
      }
      org.recordings.push(recording)
      return toRecordingDto(recording, now)
    })
    if (!result) {
      return reply(request, { message: 'This room is already being recorded.' }, 409)
    }
    notifyWorld(caller.organizationId, result.id, { room, by: caller.account.name })
    announce(caller.organizationId)
    return reply(request, { data: result }, 201)
  }),

  http.post(api('/recordings/:id/stop'), ({ request, params }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    const now = Date.now()
    const result = withRecordings(caller.organizationId, now, alertAdmins, (org) => {
      const recording = org.recordings.find((r) => r.id === params.id)
      if (!recording) return 404
      if (recording.hostId !== caller.account.id && !ADMINS.has(caller.role)) return 403
      if (recording.state === 'recording') {
        // Finalized: the upload worker takes it from here (Pending).
        recording.state = 'queued'
        recording.stoppedAt = now
        recording.since = now
      }
      return toRecordingDto(recording, now)
    })
    // Also clears a notice the mock no longer knows (e.g. its storage was cleared).
    if (result === 404 || typeof result === 'object')
      notifyWorld(caller.organizationId, String(params.id))
    if (result === 404) return reply(request, { message: 'Recording not found.' }, 404)
    if (result === 403) return forbidden(request, 'Only the host or an admin can stop it.')
    announce(caller.organizationId)
    return reply(request, { data: result })
  }),

  http.post(api('/recordings/:id/retry'), ({ request, params }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    if (!ADMINS.has(caller.role)) return forbidden(request, 'Only admins can retry uploads.')
    const now = Date.now()
    const result = withRecordings(caller.organizationId, now, alertAdmins, (org) => {
      const recording = org.recordings.find((r) => r.id === params.id)
      if (!recording) return null
      // Idempotent: only a failed upload is queued again; anything else is left as it is.
      if (recording.state === 'failed') {
        recording.state = 'queued'
        recording.attempt = 0
        recording.transient = false
        recording.error = undefined
        recording.since = now
      }
      return toRecordingDto(recording, now)
    })
    if (!result) return reply(request, { message: 'Recording not found.' }, 404)
    announce(caller.organizationId)
    return reply(request, { data: result })
  }),

  http.get(api('/drive'), ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    const drive = withRecordings(caller.organizationId, Date.now(), alertAdmins, (org) => org.drive)
    return reply(request, { data: drive })
  }),

  http.post(api('/drive/connect'), ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    if (!ADMINS.has(caller.role)) return forbidden(request, 'Only admins can connect Drive.')
    // Laravel returns Google's consent URL; the mock skips the consent screen and connects.
    withRecordings(caller.organizationId, Date.now(), alertAdmins, (org) => {
      org.drive.state = 'connected'
    })
    announce(caller.organizationId)
    return reply(request, { data: { redirect_url: null } })
  }),

  http.put(api('/drive/folder'), async ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    if (!ADMINS.has(caller.role)) return forbidden(request, 'Only admins can change the folder.')
    const { folder } = (await request.json().catch(() => ({}))) as { folder?: unknown }
    const name = typeof folder === 'string' ? folder.trim() : ''
    if (name.length < 1 || name.length > 200) {
      return reply(
        request,
        { message: 'Folder is required.', errors: { folder: ['Required.'] } },
        422,
      )
    }
    const drive = withRecordings(caller.organizationId, Date.now(), alertAdmins, (org) => {
      org.drive.folder = name
      return org.drive
    })
    announce(caller.organizationId)
    return reply(request, { data: drive })
  }),

  http.delete(api('/drive'), ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return forbidden(request)
    if (!ADMINS.has(caller.role)) return forbidden(request, 'Only admins can disconnect Drive.')
    withRecordings(caller.organizationId, Date.now(), alertAdmins, (org) => {
      org.drive.state = 'disconnected'
    })
    announce(caller.organizationId)
    return reply(request, null, 204)
  }),
]
