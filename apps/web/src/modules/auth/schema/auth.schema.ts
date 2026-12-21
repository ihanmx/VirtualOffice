import i18n from 'i18next'
import { z } from 'zod'
import { isValidPhone } from '@/shared/utils/phone'
import { OTP_LENGTH, PASSWORD_MIN_LENGTH, STUDENT_RANGES } from '../utils/auth.constants'

/* ---------- Form schemas (client-side validation; the server validates again) ---------- */

const phoneFields = {
  country: z.string().min(2),
  phone: z
    .string()
    .trim()
    .min(1, { error: () => i18n.t('auth.validation.enterPhone') }),
}

function refinePhone(data: { country: string; phone: string }, ctx: z.RefinementCtx) {
  if (data.phone && !isValidPhone(data.country, data.phone)) {
    ctx.addIssue({
      code: 'custom',
      path: ['phone'],
      message: i18n.t('auth.validation.invalidPhone'),
    })
  }
}

const newPassword = z
  .string()
  .min(PASSWORD_MIN_LENGTH, {
    error: () => i18n.t('auth.validation.minPassword', { count: PASSWORD_MIN_LENGTH }),
  })
  .max(128, { error: () => i18n.t('auth.validation.passwordTooLong') })

export const signInSchema = z
  .object({
    ...phoneFields,
    password: z.string().min(1, { error: () => i18n.t('auth.validation.enterPassword') }),
  })
  .superRefine(refinePhone)

export const registerCompanySchema = z
  .object({
    companyName: z
      .string()
      .trim()
      .min(2, { error: () => i18n.t('auth.validation.enterCompany') })
      .max(120),
    fullName: z
      .string()
      .trim()
      .min(2, { error: () => i18n.t('auth.validation.enterFullName') })
      .max(120),
    ...phoneFields,
    password: newPassword,
    confirmPassword: z.string().min(1, { error: () => i18n.t('auth.validation.confirmPassword') }),
    studentsRange: z
      .string()
      .refine((value) => (STUDENT_RANGES as readonly string[]).includes(value), {
        error: () => i18n.t('auth.validation.selectStudents'),
      }),
    acceptTerms: z
      .boolean()
      .refine((value) => value, { error: () => i18n.t('auth.validation.acceptTerms') }),
  })
  .superRefine((data, ctx) => {
    refinePhone(data, ctx)
    if (data.confirmPassword && data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: i18n.t('auth.validation.passwordsMismatch'),
      })
    }
  })

export const resetRequestSchema = z.object(phoneFields).superRefine(refinePhone)

export const resetConfirmSchema = z.object({
  code: z.string().regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), {
    error: () => i18n.t('auth.validation.enterCode', { count: OTP_LENGTH }),
  }),
  password: newPassword,
})
