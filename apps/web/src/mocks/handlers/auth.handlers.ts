import { delay, http } from 'msw'
import { env } from '@/config/env'
import { mockAccounts, toSessionUser } from '../server/accounts'
import { reply } from '../server/cors'
import { mockServer } from '../server/sessions'

/**
 * MOCK BACKEND — the auth endpoints of docs/api/auth-contract.md, behaving like Laravel Sanctum:
 * cookie mode needs the CSRF token (else 419), token mode returns and checks a Bearer token.
 */

const api = (path: string) => `${env.apiBaseUrl}${path}`

/** Laravel answers in ~100–300 ms; a short delay makes loading states visible. */
const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400

/** Sign-in throttling, like Laravel's `throttle` (SRS §4.1 brute-force protection). */
const MAX_ATTEMPTS = 5
const LOCK_SECONDS = 60
const failures = new Map<string, { count: number; lockedUntil: number }>()

const bearer = (request: Request) =>
  request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1] ?? null

/** The signed-in account for this request, in the active auth mode. */
function currentUserId(request: Request): string | null {
  if (env.authMode === 'token') {
    const token = bearer(request)
    return token ? mockServer.tokenUserId(token) : null
  }
  return mockServer.sessionUserId()
}

const unauthenticated = (request: Request) => reply(request, { message: 'Unauthenticated.' }, 401)

export const authHandlers = [
  // Cookie mode only: Laravel sets XSRF-TOKEN (readable) + the session cookie (httpOnly).
  http.get(env.csrfCookieUrl, ({ request }) => {
    mockServer.issueCsrf()
    return reply(request, null, 204)
  }),

  http.post(api('/auth/login'), async ({ request }) => {
    await delay(LATENCY_MS)

    if (env.authMode === 'cookie' && !mockServer.csrfMatches(request.headers.get('x-xsrf-token'))) {
      return reply(request, { message: 'CSRF token mismatch.' }, 419)
    }

    const { phone, password } = (await request.json()) as { phone?: string; password?: string }
    const key = phone ?? ''
    const now = Date.now()
    const record = failures.get(key)
    if (record && record.lockedUntil > now) {
      const retryAfter = Math.ceil((record.lockedUntil - now) / 1000)
      return reply(request, { message: 'Too many login attempts.' }, 429, {
        'Retry-After': String(retryAfter),
      })
    }

    const account = mockAccounts.find((a) => a.phone === phone && a.password === password)
    if (!account) {
      const count = (record?.count ?? 0) + 1
      failures.set(key, {
        count: count >= MAX_ATTEMPTS ? 0 : count,
        lockedUntil: count >= MAX_ATTEMPTS ? now + LOCK_SECONDS * 1000 : 0,
      })
      // Same answer for an unknown phone and a wrong password (SRS §4.1: no enumeration).
      const message = 'These credentials do not match our records.'
      return reply(request, { message, errors: { phone: [message] } }, 422)
    }
    failures.delete(key)

    if (account.status !== 'active') {
      const message =
        account.status === 'company_pending'
          ? 'Your company is still waiting for admin approval.'
          : 'Your company’s registration was not approved.'
      return reply(request, { message, code: account.status }, 403)
    }

    if (env.authMode === 'token') {
      return reply(request, { data: { token: mockServer.issueToken(account.id) } })
    }
    mockServer.startSession(account.id)
    return reply(request, null, 204)
  }),

  http.get(api('/auth/me'), async ({ request }) => {
    await delay(LATENCY_MS / 2)
    const account = mockAccounts.find((a) => a.id === currentUserId(request))
    if (!account) return unauthenticated(request)
    return reply(request, { data: toSessionUser(account) })
  }),

  http.post(api('/auth/logout'), ({ request }) => {
    if (!currentUserId(request)) return unauthenticated(request)
    const token = bearer(request)
    if (env.authMode === 'token' && token) mockServer.revokeToken(token)
    else mockServer.endSession()
    return reply(request, null, 204)
  }),
]
