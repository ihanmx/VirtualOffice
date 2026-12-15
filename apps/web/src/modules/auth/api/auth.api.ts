import { ApiClient, tokenService } from '@/services/api'
import { authSessionSchema } from '../schema/auth.schema'
import type {
  AuthSession,
  RegisterCompanyRequest,
  ResetConfirmRequest,
  ResetRequestRequest,
  SignInRequest,
} from '../types/auth.types'

/**
 * Auth endpoints (Laravel API). Contract to be confirmed in the OpenAPI spec (docs/PLAN.md Sprint 1).
 * Until then the dev mocks in src/mocks/handlers/auth.handlers.ts implement the same contract.
 */
export const authEndpoints = {
  signIn: '/auth/login',
  signOut: '/auth/logout',
  registerCompany: '/auth/company-registrations',
  requestPasswordReset: '/auth/password/forgot',
  resetPassword: '/auth/password/reset',
} as const

export const authApi = {
  signIn(payload: SignInRequest): Promise<AuthSession> {
    return ApiClient.post(authEndpoints.signIn, payload, { schema: authSessionSchema })
  },

  signOut(): Promise<void> {
    return ApiClient.post(authEndpoints.signOut)
  },

  registerCompany(payload: RegisterCompanyRequest): Promise<void> {
    return ApiClient.post(authEndpoints.registerCompany, payload)
  },

  /** Always resolves the same way whether or not the number exists (SRS §4.2: no enumeration). */
  requestPasswordReset(payload: ResetRequestRequest): Promise<void> {
    return ApiClient.post(authEndpoints.requestPasswordReset, payload)
  },

  resetPassword(payload: ResetConfirmRequest): Promise<void> {
    return ApiClient.post(authEndpoints.resetPassword, payload)
  },
}

/** Local session persistence (token storage is delegated to tokenService, docs/PLAN.md FE-1). */
export const sessionStore = {
  save(session: AuthSession): void {
    tokenService.setToken(session.token)
  },
  clear(): void {
    tokenService.clearToken()
  },
  isAuthenticated(): boolean {
    return tokenService.hasToken()
  },
  subscribe(listener: () => void): () => void {
    return tokenService.subscribe(listener)
  },
}
