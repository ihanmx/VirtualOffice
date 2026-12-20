import { z } from 'zod'

/** The backend sends daily and weekly summaries (no monthly email). */
export const EMAIL_FREQUENCIES = ['daily', 'weekly'] as const

/** "a@x.com, b@y.com" → ["a@x.com", "b@y.com"]. */
export const splitEmails = (value: string) =>
  value
    .split(/[,;\s]+/)
    .map((email) => email.trim())
    .filter(Boolean)

/** Email schedule for a report. Messages are i18n keys. */
export const emailScheduleSchema = z.object({
  frequency: z
    .string()
    .refine((value) => (EMAIL_FREQUENCIES as readonly string[]).includes(value), {
      error: 'admin.reports.email.errors.frequency',
    }),
  recipients: z
    .string()
    .refine((value) => splitEmails(value).length > 0, {
      error: 'admin.reports.email.errors.recipientsRequired',
    })
    .refine((value) => splitEmails(value).every((email) => z.email().safeParse(email).success), {
      error: 'admin.reports.email.errors.recipientsInvalid',
    }),
})

export type EmailScheduleForm = z.infer<typeof emailScheduleSchema>
