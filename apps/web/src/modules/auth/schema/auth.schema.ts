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
