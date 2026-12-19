import { http, HttpResponse } from 'msw'
import { env } from '@/config/env'
import { mockOrganizations } from '../server/accounts'
import { corsHeaders, reply } from '../server/cors'
import { currentMembership } from '../server/currentUser'

/**
 * MOCK BACKEND — calendar subscription feed (docs/api/calendar-contract.md). Laravel keeps one
 * secret token per user + organization; the feed URL itself is the credential (no sign-in), so
 * calendar apps can fetch it. Reset = new token, the old link stops working.
 */
const KEY = 'vo.mock.server.calendar'
type Db = Record<string, { userId: string; organizationId: string }>

const load = (): Db => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Db
  } catch {
    return {}
  }
}
const save = (db: Db) => localStorage.setItem(KEY, JSON.stringify(db))
const feedUrl = (token: string) => `${env.apiBaseUrl}/calendar/feeds/${token}.ics`

function tokenFor(userId: string, organizationId: string, reset: boolean): string {
  const db = load()
  const existing = Object.keys(db).find(
    (token) => db[token]!.userId === userId && db[token]!.organizationId === organizationId,
  )
  if (existing && !reset) return existing
  if (existing) delete db[existing]
  const token = crypto.randomUUID().replaceAll('-', '') + crypto.randomUUID().slice(0, 8)
  db[token] = { userId, organizationId }
  save(db)
  return token
}

/** The demo schedule: the evening cohort, Sunday–Thursday 18:00–21:00 in the organization's zone. */
function icsFor(organizationId: string): string {
  const org = mockOrganizations.find((o) => o.id === organizationId)
  const zone = org?.timezone ?? 'UTC'
  const name = org?.name ?? 'cirvo'
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//cirvo//Schedule//EN',
    'CALSCALE:GREGORIAN',
    `X-WR-CALNAME:${name} sessions`,
    `X-WR-TIMEZONE:${zone}`,
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H',
    'BEGIN:VEVENT',
    `UID:frontend-cohort-${organizationId}@cirvo`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=${zone}:20261201T180000`,
    `DTEND;TZID=${zone}:20261201T210000`,
    'RRULE:FREQ=WEEKLY;BYDAY=SU,MO,TU,WE,TH',
    'SUMMARY:Frontend cohort',
    `DESCRIPTION:Join from the virtual office: ${window.location.origin}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

export const calendarHandlers = [
  http.get(`${env.apiBaseUrl}/calendar/feed`, ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return reply(request, { message: 'Forbidden.' }, 403)
    const token = tokenFor(caller.account.id, caller.organizationId, false)
    return reply(request, { data: { url: feedUrl(token) } })
  }),

  http.post(`${env.apiBaseUrl}/calendar/feed/reset`, ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return reply(request, { message: 'Forbidden.' }, 403)
    const token = tokenFor(caller.account.id, caller.organizationId, true)
    return reply(request, { data: { url: feedUrl(token) } })
  }),

  // Public: calendar apps fetch it without a session; the token is the credential.
  http.get(`${env.apiBaseUrl}/calendar/feeds/:file`, ({ request, params }) => {
    const token = String(params.file).replace(/\.ics$/, '')
    const owner = load()[token]
    if (!owner) return reply(request, { message: 'Not found.' }, 404)
    return new HttpResponse(icsFor(owner.organizationId), {
      headers: { ...corsHeaders(request), 'Content-Type': 'text/calendar; charset=utf-8' },
    })
  }),
]
