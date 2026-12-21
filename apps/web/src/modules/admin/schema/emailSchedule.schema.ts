import { z } from 'zod'

/** The backend sends daily and weekly summaries (no monthly email). */
export const EMAIL_FREQUENCIES = ['daily', 'weekly'] as const

/** "a@x.com, b@y.com" → ["a@x.com", "b@y.com"]. */
export const splitEmails = (value: string) =>
  value
    .split(/[,;\s]+/)
    .map((email) => email.trim())
    .filter(Boolean)

export const isEmail = (value: string) => z.email().safeParse(value).success

/** Email schedule for a report. Messages are i18n keys. */
export const emailScheduleSchema = z.object({
  frequency: z
    .string()
    .refine((value) => (EMAIL_FREQUENCIES as readonly string[]).includes(value), {
      error: 'admin.reports.email.errors.frequency',
    }),
  recipients: z
    .array(z.string())
    .min(1, { error: 'admin.reports.email.errors.recipientsRequired' })
    .refine((emails) => emails.every(isEmail), {
      error: 'admin.reports.email.errors.recipientsInvalid',
    }),
})

export type EmailScheduleForm = z.infer<typeof emailScheduleSchema>
