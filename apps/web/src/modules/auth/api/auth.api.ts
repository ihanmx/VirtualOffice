import { ApiClient, ApiError, sessionStrategy } from '@/services/api'
import { sessionUserSchema } from '../schema/session.schema'
import type { SessionUser, SignInRequest } from '../types/auth.types'

/**
 * Auth endpoints (Laravel API). The contract the backend team must match is in
 * docs/api/auth-contract.md; in development the MSW mocks (src/mocks/handlers) implement it.
 */
export const authEndpoints = {
  signIn: '/auth/login',
  signOut: '/auth/logout',
  me: '/me',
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

/** TanStack Query keys for the session. Everything else is cleared on sign-out / org switch. */
export const authKeys = {
  all: ['auth'] as const,
  me: ['auth', 'me'] as const,
}

export const authApi = {
  /** Cookie mode gets the CSRF cookie first; token mode keeps the returned token. */
  async signIn(payload: SignInRequest): Promise<void> {
    await sessionStrategy.prepareSignIn()
    const body = await ApiClient.post<unknown>(authEndpoints.signIn, payload)
    sessionStrategy.afterSignIn(body)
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
