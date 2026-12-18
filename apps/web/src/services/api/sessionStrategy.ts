import axios, { type InternalAxiosRequestConfig } from 'axios'
import { z } from 'zod'
import { env } from '@/config/env'
import { tokenService } from './tokenService'

export type AuthMode = 'cookie' | 'token'

/**
 * Everything that differs between the two ways of staying signed in (docs/PLAN.md FE-1).
 * Pages, guards and modules never know which one is active: switch with `VITE_AUTH_MODE`.
 */
export interface SessionStrategy {
  readonly mode: AuthMode
  /** Axios defaults: send cookies and the CSRF header (cookie mode only). */
  readonly axiosDefaults: { withCredentials: boolean; withXSRFToken: boolean }
  /** Before the sign-in request (cookie mode: get the CSRF cookie). */
  prepareSignIn(): Promise<void>
  /** With the sign-in response body (token mode: keep the token). */
  afterSignIn(body: unknown): void
  /** On every request (token mode: add the Bearer header). */
  authorize(config: InternalAxiosRequestConfig): void
  /** After sign-out or a 401 (token mode: forget the token). */
  clear(): void
}

/**
 * Cookie mode — Laravel Sanctum "SPA authentication".
 * The server keeps the session in an httpOnly cookie that JavaScript cannot read; the browser
 * sends it automatically. Laravel also sets an `XSRF-TOKEN` cookie that Axios copies into the
 * `X-XSRF-TOKEN` header (CSRF protection, SRS §12). Nothing is stored by the app.
 */
export const cookieSession: SessionStrategy = {
  mode: 'cookie',
  axiosDefaults: { withCredentials: true, withXSRFToken: true },
  async prepareSignIn() {
    await axios.get(env.csrfCookieUrl, { withCredentials: true })
  },
  afterSignIn() {},
  authorize() {},
  clear() {},
}

const tokenBodySchema = z.object({
  data: z.object({ token: z.string().min(1) }).optional(),
  token: z.string().min(1).optional(),
})

/**
 * Token mode — Sanctum/Passport API tokens.
 * The sign-in response contains a token (`{ token }` or `{ data: { token } }`); the app keeps it
 * through tokenService and sends `Authorization: Bearer <token>` on every request.
 */
export const tokenSession: SessionStrategy = {
  mode: 'token',
  axiosDefaults: { withCredentials: false, withXSRFToken: false },
  async prepareSignIn() {},
  afterSignIn(body) {
    const parsed = tokenBodySchema.safeParse(body)
    const token = parsed.success ? (parsed.data.data?.token ?? parsed.data.token) : undefined
    if (!token) throw new Error('Token mode: the sign-in response has no token.')
    tokenService.setToken(token)
  },
  authorize(config) {
    const token = tokenService.getToken()
    if (token) config.headers.set('Authorization', `Bearer ${token}`)
  },
  clear() {
    tokenService.clearToken()
  },
}

export const sessionStrategy: SessionStrategy =
  env.authMode === 'token' ? tokenSession : cookieSession
