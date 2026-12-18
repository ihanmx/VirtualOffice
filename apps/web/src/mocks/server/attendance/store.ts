import type { AttendanceStatus } from '@/shared/utils/attendance'
import { mockAccounts, mockOrganizations } from '../accounts'
import { localDate, to24h, zonedTime } from '../time'
import { computeAttendance, DEFAULT_POLICY, type AttendanceEvent } from './engine'
import { adminSeed } from './seed.admin'
import { mentorSeed } from './seed.mentor'

/**
 * MOCK BACKEND STATE — attendance events and corrections, kept in localStorage
 * (`vo.mock.server.attendance`) like a server database would keep them.
 *
 * Two kinds of rows:
 *  - seed rows: fixed sample results from the designs (Mentorship HQ only);
 *  - live rows: the demo accounts Omar, Yusuf and Nour, computed by the engine from the events
 *    their browser sends (join / heartbeat / leave). Their session is "Frontend cohort",
 *    4 hours, starting at the top of the hour when it is first needed that day (see
 *    `startLiveSessionMinutesAgo` to test lateness).
 */

/** `GET /attendance` item — the contract in docs/api/attendance-contract.md. */
export interface AttendanceDto {
  id: string
  member: { id: string; name: string; role: 'mentor' | 'student'; team: string }
  session: { title: string; start: string; end: string }
  first_join: string | null
  counted_lateness_min: number
  connected_min: number
  scheduled_min: number
  disconnects: number
  status: AttendanceStatus
  final: boolean
  correction: { reason: string; by: string; at: string } | null
}

interface Correction {
  status: AttendanceStatus
  reason: string
  by: string
  at: number
}

interface DayState {
  live?: { start: number; end: number }
  events: Record<string, AttendanceEvent[]>
  corrections: Record<string, Correction>
}

type Db = Record<string, Record<string, DayState>>

const KEY = 'vo.mock.server.attendance'
const SESSION_MIN = 240
const HOUR = 3_600_000

const TEAM_TITLES: Record<string, string> = {
  frontend: 'Frontend cohort',
  backend: 'Backend cohort',
  uiux: 'UI/UX studio',
}

/** Demo accounts whose attendance is computed live, per organization. */
export const LIVE_MEMBERS = [
  { userId: 'u-multi', organizationId: 'org-hq', role: 'mentor', team: 'frontend' },
  { userId: 'u-mentor', organizationId: 'org-hq', role: 'mentor', team: 'frontend' },
  { userId: 'u-student', organizationId: 'org-hq', role: 'student', team: 'frontend' },
] as const

function load(): Db {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? '{}') as Db
  } catch {
    return {}
  }
}

function save(db: Db): void {
  window.localStorage.setItem(KEY, JSON.stringify(db))
}

function timezoneOf(organizationId: string): string {
  return mockOrganizations.find((org) => org.id === organizationId)?.timezone ?? 'UTC'
}

export const today = (organizationId: string, now: number) =>
  localDate(now, timezoneOf(organizationId))

/** Read-modify-write one day of one organization. */
function withDay<T>(organizationId: string, date: string, fn: (day: DayState) => T): T {
  const db = load()
  const org = (db[organizationId] ??= {})
  const day = (org[date] ??= { events: {}, corrections: {} })
  const result = fn(day)
  save(db)
  return result
}

/** The live demo session of `date`, created at the top of the current hour if missing. */
function ensureLive(day: DayState, now: number) {
  day.live ??= {
    start: Math.floor(now / HOUR) * HOUR,
    end: Math.floor(now / HOUR) * HOUR + SESSION_MIN * 60_000,
  }
  return day.live
}

export function liveMember(userId: string, organizationId: string) {
  return LIVE_MEMBERS.find((m) => m.userId === userId && m.organizationId === organizationId)
}

/**
 * A join / heartbeat / leave, stamped with the server time. Returns the live session, or null when
 * the member has no session to count right now (no schedule, or more than an hour before / after).
 */
export function recordEvent(
  organizationId: string,
  userId: string,
  type: AttendanceEvent['type'],
  now: number,
): { start: number; end: number; firstJoin: boolean; countedLatenessMin: number } | null {
  if (!liveMember(userId, organizationId)) return null
  return withDay(organizationId, today(organizationId, now), (day) => {
    const live = ensureLive(day, now)
    if (now < live.start - HOUR || now > live.end) return null
    const events = (day.events[userId] ??= [])
    const firstJoin = type === 'join' && !events.some((event) => event.type === 'join')
    events.push({ type, at: now })
    const rawMin = Math.max(0, Math.floor((now - live.start) / 60_000))
    return { ...live, firstJoin, countedLatenessMin: Math.max(0, rawMin - DEFAULT_POLICY.graceMin) }
  })
}

/** The session title of a live member (for notifications). */
export const LIVE_SESSION_TITLE = 'Frontend cohort'

export function hasJoined(organizationId: string, userId: string, now: number): boolean {
  return withDay(organizationId, today(organizationId, now), (day) =>
    (day.events[userId] ?? []).some((event) => event.type === 'join'),
  )
}

const iso = (ms: number) => new Date(ms).toISOString()

function seedRows(organizationId: string, date: string): AttendanceDto[] {
  if (organizationId !== 'org-hq') return []
  const timeZone = timezoneOf(organizationId)
  return [...adminSeed, ...mentorSeed].map((row) => {
    const start = zonedTime(date, to24h(row.scheduledStart), timeZone)
    return {
      id: `${row.id}-${date}`,
      member: { id: row.id, name: row.name, role: row.role, team: row.team },
      session: {
        title: TEAM_TITLES[row.team] ?? row.team,
        start: iso(start),
        end: iso(zonedTime(date, to24h(row.scheduledEnd), timeZone)),
      },
      first_join: row.firstJoin ? iso(zonedTime(date, to24h(row.firstJoin), timeZone)) : null,
      counted_lateness_min: row.latenessMin,
      connected_min: row.connectedMin,
      scheduled_min: row.scheduledMin,
      disconnects: row.disconnects,
      status: row.status,
      final: true,
      correction: null,
    }
  })
}

function liveRows(
  organizationId: string,
  day: DayState,
  date: string,
  now: number,
): AttendanceDto[] {
  const live = ensureLive(day, now)
  return LIVE_MEMBERS.filter((m) => m.organizationId === organizationId).map((member) => {
    const account = mockAccounts.find((a) => a.id === member.userId)!
    const result = computeAttendance(live, day.events[member.userId] ?? [], DEFAULT_POLICY, now)
    return {
      id: `live-${member.userId}-${date}`,
      member: { id: member.userId, name: account.name, role: member.role, team: member.team },
      session: { title: TEAM_TITLES[member.team]!, start: iso(live.start), end: iso(live.end) },
      first_join: result.firstJoin === null ? null : iso(result.firstJoin),
      counted_lateness_min: result.countedLatenessMin,
      connected_min: result.connectedMin,
      scheduled_min: SESSION_MIN,
      disconnects: result.disconnects,
      status: result.status,
      final: result.final,
      correction: null,
    }
  })
}

/** Every attendance row of `date` in the organization, with corrections applied. */
export function listAttendance(organizationId: string, date: string, now: number): AttendanceDto[] {
  const todayDate = today(organizationId, now)
  if (date > todayDate) return []
  return withDay(organizationId, date, (day) => {
    const rows = [
      ...seedRows(organizationId, date),
      ...(date === todayDate ? liveRows(organizationId, day, date, now) : []),
    ]
    return rows.map((row) => {
      const correction = day.corrections[row.id]
      if (!correction) return row
      const by = mockAccounts.find((a) => a.id === correction.by)?.name ?? correction.by
      return {
        ...row,
        status: correction.status,
        final: true,
        correction: { reason: correction.reason, by, at: iso(correction.at) },
      }
    })
  })
}

/** Manual adjustment with a reason (SRS §5.2) — audit-logged on the real server. */
export function correctAttendance(
  organizationId: string,
  recordId: string,
  correction: Correction,
  now: number,
): AttendanceDto | null {
  const date = recordId.slice(-10)
  const exists = listAttendance(organizationId, date, now).some((row) => row.id === recordId)
  if (!exists) return null
  withDay(organizationId, date, (day) => {
    day.corrections[recordId] = correction
  })
  return listAttendance(organizationId, date, now).find((row) => row.id === recordId) ?? null
}

/* ---- Dev helpers (window.voMock in the browser) ---- */

/** Forget today's events, corrections and live session of the organization. */
export function resetToday(organizationId: string, now: number): void {
  const db = load()
  delete db[organizationId]?.[today(organizationId, now)]
  save(db)
}

/** Move today's live session so it started `minutes` ago — e.g. 15 → joining now is Late 5 min. */
export function startLiveSessionMinutesAgo(
  organizationId: string,
  minutes: number,
  now: number,
): void {
  withDay(organizationId, today(organizationId, now), (day) => {
    const start = now - minutes * 60_000
    day.live = { start, end: start + SESSION_MIN * 60_000 }
    day.events = {}
  })
}
