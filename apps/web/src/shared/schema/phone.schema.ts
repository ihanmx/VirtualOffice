import i18n from 'i18next'
import { z } from 'zod'
import { isValidPhone } from '../utils/phone'

/** The two fields of PhoneInputField; add `.superRefine(refinePhone)` to the form's schema. */
export const phoneFields = {
  country: z.string().min(2),
  phone: z
    .string()
    .trim()
    .min(1, { error: () => i18n.t('auth.validation.enterPhone') }),
}

export function refinePhone(data: { country: string; phone: string }, ctx: z.RefinementCtx) {
  if (data.phone && !isValidPhone(data.country, data.phone)) {
    ctx.addIssue({
      code: 'custom',
      path: ['phone'],
      message: i18n.t('auth.validation.invalidPhone'),
    })
  }
}
