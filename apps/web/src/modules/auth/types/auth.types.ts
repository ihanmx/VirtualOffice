import type { z } from 'zod'
import type {
  authSessionSchema,
  authUserSchema,
  registerCompanySchema,
  resetConfirmSchema,
  resetRequestSchema,
  signInSchema,
} from '../schema/auth.schema'

/* ---------- Form values ---------- */

export type SignInForm = z.infer<typeof signInSchema>
export type RegisterCompanyForm = z.infer<typeof registerCompanySchema>
export type ResetRequestForm = z.infer<typeof resetRequestSchema>
export type ResetConfirmForm = z.infer<typeof resetConfirmSchema>

/* ---------- API responses ---------- */

export type AuthUser = z.infer<typeof authUserSchema>
export type AuthSession = z.infer<typeof authSessionSchema>

/* ---------- API requests (Laravel snake_case, phone in E.164) ---------- */

export interface SignInRequest {
  phone: string
  password: string
}

export interface RegisterCompanyRequest {
  company_name: string
  full_name: string
  phone: string
  password: string
  password_confirmation: string
  students_range: string
  accept_terms: boolean
}

export interface ResetRequestRequest {
  phone: string
}

export interface ResetConfirmRequest {
  phone: string
  code: string
  password: string
}

/* ---------- UI ---------- */

export interface AuthBanner {
  tone: 'warning' | 'error'
  message: string
}

export type ResetStep = 'request' | 'verify' | 'done'
