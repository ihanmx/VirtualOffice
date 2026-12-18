# Auth API layer — recovery copy

> **2026-12-17:** sign in, session (`/auth/me`), sign out and the guards are back in the app,
> rewritten for cookie/token modes (see `docs/api/auth-contract.md`). Still to restore from this
> copy: `useRegisterCompany`, `usePasswordReset`, `applyServerErrors` and their endpoints.

Removed from `apps/web/src/modules/auth` while we are in the UI stage (2026-12-15).
Restore these files when we connect the Laravel API (Sprint 2 API work). `schema/auth.schema.ts` and
`utils/auth.constants.ts` are kept in the app in a trimmed form; the full versions are below.

Restore needs `react-hook-form` + `@hookform/resolvers` (still installed) and `services/api` (kept).

## `modules/auth/api/auth.api.ts`

```ts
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
```

## `modules/auth/hooks/useSignIn.ts`

```ts
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { ApiError } from '@/services/api'
import { authApi, sessionStore } from '../api/auth.api'
import { signInDefaults, signInSchema } from '../schema/auth.schema'
import type { AuthBanner, SignInForm } from '../types/auth.types'
import { errorMessage } from '../utils/applyServerErrors'
import { AUTH_ERROR_CODES } from '../utils/auth.constants'
import { authContent } from '../utils/auth.content'
import { toSignInRequest } from '../utils/auth.mappers'

function bannerFor(error: unknown): AuthBanner {
  if (error instanceof ApiError && error.code === AUTH_ERROR_CODES.companyPending) {
    return { tone: 'warning', message: error.message || authContent.fallback.companyPending }
  }
  if (error instanceof ApiError && error.code === AUTH_ERROR_CODES.companyRejected) {
    return { tone: 'error', message: error.message || authContent.fallback.companyRejected }
  }
  return { tone: 'error', message: errorMessage(error) }
}

/** Sign-in screen logic (SRS §4.1). */
export function useSignIn() {
  const navigate = useNavigate()
  const location = useLocation()
  const [banner, setBanner] = useState<AuthBanner | null>(null)

  const form = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: signInDefaults,
    mode: 'onTouched',
  })

  const mutation = useMutation({
    mutationFn: (values: SignInForm) => authApi.signIn(toSignInRequest(values)),
    onSuccess: (session) => {
      sessionStore.save(session)
      const from = (location.state as { from?: string } | null)?.from
      navigate(from ?? paths.home, { replace: true })
    },
    onError: (error) => setBanner(bannerFor(error)),
  })

  const onSubmit = form.handleSubmit((values) => {
    setBanner(null)
    mutation.mutate(values)
  })

  return { form, onSubmit, banner, isSubmitting: mutation.isPending }
}
```

## `modules/auth/hooks/useRegisterCompany.ts`

```ts
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { authApi } from '../api/auth.api'
import { registerCompanyDefaults, registerCompanySchema } from '../schema/auth.schema'
import type { RegisterCompanyForm } from '../types/auth.types'
import { applyServerErrors, errorMessage } from '../utils/applyServerErrors'
import { registerCompanyFieldMap, toRegisterCompanyRequest } from '../utils/auth.mappers'

/** "Register your company" request form. The company can sign in once an admin approves it. */
export function useRegisterCompany() {
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<RegisterCompanyForm>({
    resolver: zodResolver(registerCompanySchema),
    defaultValues: registerCompanyDefaults,
    mode: 'onTouched',
  })

  const mutation = useMutation({
    mutationFn: (values: RegisterCompanyForm) =>
      authApi.registerCompany(toRegisterCompanyRequest(values)),
    onError: (error) => {
      if (!applyServerErrors(error, form.setError, registerCompanyFieldMap)) {
        setFormError(errorMessage(error))
      }
    },
  })

  const onSubmit = form.handleSubmit((values) => {
    setFormError(null)
    mutation.mutate(values)
  })

  return {
    form,
    onSubmit,
    formError,
    isSubmitting: mutation.isPending,
    isSubmitted: mutation.isSuccess,
  }
}
```

## `modules/auth/hooks/usePasswordReset.ts`

```ts
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useCountdown } from '@/shared/hooks/useCountdown'
import { authApi } from '../api/auth.api'
import type { OtpStatus } from '../components/OtpInput'
import {
  resetConfirmDefaults,
  resetConfirmSchema,
  resetRequestDefaults,
  resetRequestSchema,
} from '../schema/auth.schema'
import type { ResetConfirmForm, ResetRequestForm, ResetStep } from '../types/auth.types'
import { applyServerErrors, errorMessage } from '../utils/applyServerErrors'
import { OTP_LENGTH, OTP_RESEND_SECONDS } from '../utils/auth.constants'
import { toResetRequestRequest } from '../utils/auth.mappers'

/**
 * Forgot-password flow: request code → verify code + new password → done (SRS §4.2).
 * The phone (E.164) is kept in memory only, never in the URL.
 */
export function usePasswordReset() {
  const [step, setStep] = useState<ResetStep>('request')
  const [phone, setPhone] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const resend = useCountdown()

  const requestForm = useForm<ResetRequestForm>({
    resolver: zodResolver(resetRequestSchema),
    defaultValues: resetRequestDefaults,
    mode: 'onTouched',
  })

  const confirmForm = useForm<ResetConfirmForm>({
    resolver: zodResolver(resetConfirmSchema),
    defaultValues: resetConfirmDefaults,
    mode: 'onTouched',
  })

  const requestMutation = useMutation({
    mutationFn: (e164: string) => authApi.requestPasswordReset({ phone: e164 }),
    onSuccess: () => {
      setStep('verify')
      resend.start(OTP_RESEND_SECONDS)
    },
    onError: (error) => {
      if (!applyServerErrors(error, requestForm.setError, { phone: 'phone' })) {
        setFormError(errorMessage(error))
      }
    },
  })

  const confirmMutation = useMutation({
    mutationFn: (values: ResetConfirmForm) =>
      authApi.resetPassword({ phone: phone ?? '', code: values.code, password: values.password }),
    onSuccess: () => setStep('done'),
    onError: (error) => {
      if (!applyServerErrors(error, confirmForm.setError, { code: 'code', password: 'password' })) {
        setFormError(errorMessage(error))
      }
    },
  })

  const onRequest = requestForm.handleSubmit((values) => {
    setFormError(null)
    const { phone: e164 } = toResetRequestRequest(values)
    setPhone(e164)
    requestMutation.mutate(e164)
  })

  const onConfirm = confirmForm.handleSubmit((values) => {
    setFormError(null)
    confirmMutation.mutate(values)
  })

  const onResend = () => {
    if (!phone || resend.isRunning) return
    setFormError(null)
    confirmForm.resetField('code')
    requestMutation.mutate(phone)
  }

  const onChangeNumber = () => {
    setFormError(null)
    confirmForm.reset(resetConfirmDefaults)
    setStep('request')
  }

  const code = useWatch({ control: confirmForm.control, name: 'code' })
  const codeError = confirmForm.formState.errors.code?.message
  const codeStatus: OtpStatus = codeError
    ? 'error'
    : code.length === OTP_LENGTH
      ? 'success'
      : 'default'

  return {
    step,
    formError,
    requestForm,
    confirmForm,
    onRequest,
    onConfirm,
    onResend,
    onChangeNumber,
    isRequesting: requestMutation.isPending,
    isVerifying: confirmMutation.isPending,
    resendIn: resend.remaining,
    codeStatus,
    otpLength: OTP_LENGTH,
  }
}
```

## `modules/auth/hooks/useSession.ts`

```ts
import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { authApi, sessionStore } from '../api/auth.api'

/** Current session state + sign-out. Other modules use this through `@/modules/auth`. */
export function useSession() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isAuthenticated = useSyncExternalStore(sessionStore.subscribe, sessionStore.isAuthenticated)

  const signOut = useCallback(async () => {
    try {
      await authApi.signOut()
    } catch {
      // Sign out locally even if the server call fails (e.g. token already expired).
    }
    sessionStore.clear()
    queryClient.clear()
    navigate(paths.auth.signIn, { replace: true })
  }, [navigate, queryClient])

  return { isAuthenticated, signOut }
}
```

## `modules/auth/types/auth.types.ts`

```ts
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
```

## `modules/auth/utils/auth.mappers.ts`

```ts
import { toE164 } from '@/shared/utils/phone'
import type {
  RegisterCompanyForm,
  RegisterCompanyRequest,
  ResetRequestForm,
  ResetRequestRequest,
  SignInForm,
  SignInRequest,
} from '../types/auth.types'

/** Maps API field names back to form field names, for server-side validation errors (422). */
export const registerCompanyFieldMap: Record<string, keyof RegisterCompanyForm> = {
  company_name: 'companyName',
  full_name: 'fullName',
  phone: 'phone',
  password: 'password',
  password_confirmation: 'confirmPassword',
  students_range: 'studentsRange',
  accept_terms: 'acceptTerms',
}

/** Forms are validated before mapping, so an invalid phone here is a programming error. */
function requireE164(country: string, phone: string): string {
  const e164 = toE164(country, phone)
  if (!e164) throw new Error('Invalid phone number')
  return e164
}

export function toSignInRequest(form: SignInForm): SignInRequest {
  return { phone: requireE164(form.country, form.phone), password: form.password }
}

export function toRegisterCompanyRequest(form: RegisterCompanyForm): RegisterCompanyRequest {
  return {
    company_name: form.companyName.trim(),
    full_name: form.fullName.trim(),
    phone: requireE164(form.country, form.phone),
    password: form.password,
    password_confirmation: form.confirmPassword,
    students_range: form.studentsRange,
    accept_terms: form.acceptTerms,
  }
}

export function toResetRequestRequest(form: ResetRequestForm): ResetRequestRequest {
  return { phone: requireE164(form.country, form.phone) }
}
```

## `modules/auth/utils/applyServerErrors.ts`

```ts
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from '@/services/api'

/**
 * Copies Laravel 422 field errors onto the form. Returns true when at least one field was set,
 * so the caller can fall back to a banner for errors without a matching field.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fieldMap: Record<string, Path<T>>,
): boolean {
  if (!(error instanceof ApiError) || error.kind !== 'validation') return false
  let applied = false
  for (const [apiField, messages] of Object.entries(error.errors)) {
    const field = fieldMap[apiField]
    const message = messages[0]
    if (field && message) {
      setError(field, { type: 'server', message })
      applied = true
    }
  }
  return applied
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'An unexpected error occurred.'
}
```

## `modules/auth/schema/auth.schema.ts`

```ts
import { z } from 'zod'
import { DEFAULT_PHONE_COUNTRY, isValidPhone } from '@/shared/utils/phone'
import { OTP_LENGTH, PASSWORD_MIN_LENGTH, STUDENT_RANGES } from '../utils/auth.constants'

/* ---------- Form schemas (client-side validation; the server validates again) ---------- */

const phoneFields = {
  country: z.string().min(2),
  phone: z.string().trim().min(1, { error: 'Enter your phone number' }),
}

function refinePhone(data: { country: string; phone: string }, ctx: z.RefinementCtx) {
  if (data.phone && !isValidPhone(data.country, data.phone)) {
    ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Enter a valid phone number' })
  }
}

const newPassword = z
  .string()
  .min(PASSWORD_MIN_LENGTH, { error: `Use at least ${PASSWORD_MIN_LENGTH} characters` })
  .max(128, { error: 'Password is too long' })

export const signInSchema = z
  .object({
    ...phoneFields,
    password: z.string().min(1, { error: 'Enter your password' }),
  })
  .superRefine(refinePhone)

export const registerCompanySchema = z
  .object({
    companyName: z.string().trim().min(2, { error: 'Enter your company name' }).max(120),
    fullName: z.string().trim().min(2, { error: 'Enter your full name' }).max(120),
    ...phoneFields,
    password: newPassword,
    confirmPassword: z.string().min(1, { error: 'Confirm your password' }),
    studentsRange: z
      .string()
      .refine((value) => (STUDENT_RANGES as readonly string[]).includes(value), {
        error: 'Select the number of students',
      }),
    acceptTerms: z
      .boolean()
      .refine((value) => value, { error: 'You must accept the Terms and Privacy policy' }),
  })
  .superRefine((data, ctx) => {
    refinePhone(data, ctx)
    if (data.confirmPassword && data.password !== data.confirmPassword) {
      ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Passwords do not match' })
    }
  })

export const resetRequestSchema = z.object(phoneFields).superRefine(refinePhone)

export const resetConfirmSchema = z.object({
  code: z.string().regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), {
    error: `Enter the ${OTP_LENGTH}-digit code`,
  }),
  password: newPassword,
})

/* ---------- API response schemas (validated at runtime by ApiClient) ---------- */

export const authUserSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  name: z.string(),
  role: z.string(),
})

export const authSessionSchema = z.object({
  token: z.string().min(1),
  user: authUserSchema,
})

/* ---------- Form defaults ---------- */

export const signInDefaults = { country: DEFAULT_PHONE_COUNTRY, phone: '', password: '' }

export const registerCompanyDefaults = {
  companyName: '',
  fullName: '',
  country: DEFAULT_PHONE_COUNTRY,
  phone: '',
  password: '',
  confirmPassword: '',
  studentsRange: '',
  acceptTerms: false,
}

export const resetRequestDefaults = { country: DEFAULT_PHONE_COUNTRY, phone: '' }
export const resetConfirmDefaults = { code: '', password: '' }
```

## `modules/auth/utils/auth.constants.ts`

```ts
export const PASSWORD_MIN_LENGTH = 8
export const OTP_LENGTH = 4
export const OTP_RESEND_SECONDS = 30

/** Error codes the API returns on sign-in for companies that are not active yet. */
export const AUTH_ERROR_CODES = {
  companyPending: 'company_pending',
  companyRejected: 'company_rejected',
} as const

export const STUDENT_RANGES = ['1-20', '21-50', '51-100', '101-500', '500+'] as const
```

