import { z } from 'zod'
import { isValidPhone } from '@/shared/utils/phone'

export const TEAM_SIZES = ['1-15', '16-50', '51-200', '200+'] as const

/** Contact form (client-side only; nothing is sent yet). */
export const contactSchema = z
  .object({
    name: z.string().trim().min(2, { error: 'contact.errors.name' }),
    organization: z.string().trim().min(2, { error: 'contact.errors.organization' }),
    country: z.string(),
    phone: z.string().trim(),
    email: z.email({ error: 'contact.errors.email' }),
    teamSize: z.string().refine((value) => (TEAM_SIZES as readonly string[]).includes(value), {
      error: 'contact.errors.teamSize',
    }),
    message: z.string().trim().min(10, { error: 'contact.errors.message' }),
  })
  .refine((data) => !data.phone || isValidPhone(data.country, data.phone), {
    path: ['phone'],
    error: 'contact.errors.phone',
  })

export type ContactForm = z.input<typeof contactSchema>
