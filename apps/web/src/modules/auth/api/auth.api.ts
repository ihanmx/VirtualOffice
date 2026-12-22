import { z } from 'zod'
import { ApiClient, ApiError, sessionStrategy } from '@/services/api'
import { sessionUserSchema } from '../schema/session.schema'
import type { SessionUser, SignInRequest } from '../types/auth.types'

/**
 * Auth endpoints (Laravel API). The contract the backend team must match is in
 * docs/api/auth-contract.md; in development the MSW mocks (src/mocks/handlers) implement it.
 */
export const authEndpoints = {
  signIn: '/auth/login',
  signInVerify: '/auth/login/verify',
  signInCode: '/auth/login/code',
  sessions: '/auth/sessions',
  signOut: '/auth/logout',
  me: '/me',
  exportMe: '/me/export',
  register: '/auth/register',
  passwordCode: '/auth/password/code',
  passwordReset: '/auth/password/reset',
} as const

export interface RegisterCompanyRequest {
  company_name: string
  name: string
  country: string
  phone: string
  password: string
  password_confirmation: string
  student_count: string
  timezone?: string
  terms: boolean
}

/** `GET /auth/sessions`: one signed-in browser. */
const deviceSchema = z
  .object({
    id: z.string(),
    ip_address: z.string().nullish(),
    user_agent: z.string().nullish(),
    last_active_at: z.string().nullish(),
    current: z.boolean().default(false),
  })
  .loose()
export type DeviceDto = z.infer<typeof deviceSchema>

/** A signed-in answer carries the user; the two-step answer (202) only a message. */
const isUser = (body: unknown) => !!body && typeof body === 'object' && 'id' in body

/** TanStack Query keys for the session. Everything else is cleared on sign-out / org switch. */
export const authKeys = {
  all: ['auth'] as const,
  me: ['auth', 'me'] as const,
  devices: ['auth', 'devices'] as const,
}

export const authApi = {
  /**
   * Cookie mode gets the CSRF cookie first; token mode keeps the returned token. Answers
   * `'code'` when two-step verification is on: an SMS code was sent (202, no user yet).
   */
  async signIn(payload: SignInRequest): Promise<'signed-in' | 'code'> {
    await sessionStrategy.prepareSignIn()
    const body = await ApiClient.post<unknown>(authEndpoints.signIn, payload)
    if (!isUser(body)) return 'code'
    sessionStrategy.afterSignIn(body)
    return 'signed-in'
  },

  /** Second sign-in step: the SMS code. */
  async verifySignIn(code: string): Promise<void> {
    const body = await ApiClient.post<unknown>(authEndpoints.signInVerify, { code })
    sessionStrategy.afterSignIn(body)
  },

  /** A new SMS code for the sign-in in progress. */
  async resendSignInCode(): Promise<void> {
    await ApiClient.post(authEndpoints.signInCode)
  },

  /** This account's devices (signed-in browsers). */
  devices(): Promise<DeviceDto[]> {
    return ApiClient.get(authEndpoints.sessions, { schema: z.array(deviceSchema) })
  },

  /** Sign out one device, or every other device (no id). */
  async signOutDevice(id?: string): Promise<void> {
    await ApiClient.delete(
      id ? `${authEndpoints.sessions}/${encodeURIComponent(id)}` : authEndpoints.sessions,
    )
  },

  /** Turn two-step verification on or off; the current password confirms it. */
  async setTwoFactor(body: { enabled: boolean; password: string }): Promise<void> {
    await ApiClient.patch(authEndpoints.me, {
      two_factor_enabled: body.enabled,
      password: body.password,
    })
  },

  /** Everything stored about you, as it comes (no `data` envelope). */
  exportData(): Promise<Record<string, unknown>> {
    return ApiClient.get(authEndpoints.exportMe, { schema: z.record(z.string(), z.unknown()) })
  },

  /** Delete the account for good. The API takes the password only in the address. */
  async deleteAccount(password: string): Promise<void> {
    await ApiClient.delete(authEndpoints.me, { params: { password } })
    sessionStrategy.clear()
  },

  /** Forgets the local session even when the server call fails (e.g. it already expired). */
  async signOut(): Promise<void> {
    try {
      await ApiClient.post(authEndpoints.signOut)
    } finally {
      sessionStrategy.clear()
    }
  },

  /** Register a company: a pending organization and its first admin, approved by a platform admin. */
  async register(body: RegisterCompanyRequest): Promise<void> {
    await sessionStrategy.prepareSignIn()
    await ApiClient.post(authEndpoints.register, body)
  },

  /** SMS a reset code. Always accepted, even for unknown numbers. */
  async requestPasswordCode(body: { country: string; phone: string }): Promise<void> {
    await sessionStrategy.prepareSignIn()
    await ApiClient.post(authEndpoints.passwordCode, body)
  },

  /** New password with the SMS code; signs the account out everywhere else. */
  async resetPassword(body: {
    country: string
    phone: string
    code: string
    password: string
  }): Promise<void> {
    await ApiClient.post(authEndpoints.passwordReset, {
      ...body,
      password_confirmation: body.password,
    })
  },

  /** The signed-in user, or `null` when there is no valid session (401/419). */
  async me(): Promise<SessionUser | null> {
    try {
      return await ApiClient.get(authEndpoints.me, { schema: sessionUserSchema })
    } catch (error) {
      if (error instanceof ApiError && error.kind === 'unauthorized') return null
      throw error
    }
  },
}
