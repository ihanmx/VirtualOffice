import type { z } from 'zod'
import type { signInSchema } from '../schema/auth.schema'
import type { organizationSchema, ROLES, sessionUserSchema } from '../schema/session.schema'

/* ---------- Session (from the API) ---------- */

export type Role = (typeof ROLES)[number]
export type Organization = z.infer<typeof organizationSchema>
export interface Membership {
  /** Membership id in the backend. */
  membershipId?: string
  organization: Organization
  role: Role
}
export type SessionUser = Omit<z.infer<typeof sessionUserSchema>, 'memberships'> & {
  memberships: Membership[]
}

export type SessionStatus = 'loading' | 'authenticated' | 'guest' | 'error'

/* ---------- Sign in ---------- */

export type SignInForm = z.infer<typeof signInSchema>

/** `POST /auth/login` body (phone in E.164, SRS §4.1). */
export interface SignInRequest {
  phone: string
  password: string
}

export interface AuthBanner {
  tone: 'warning' | 'error'
  message: string
}
