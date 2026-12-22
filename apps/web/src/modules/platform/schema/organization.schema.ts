import { z } from 'zod'
import { phoneFields, refinePhone } from '@/shared/schema/phone.schema'

const text = (error: string, max = 120) => z.string().trim().min(2, { error }).max(max, { error })

/** A new company and its first admin. Messages are i18n keys. */
export const organizationSchema = z
  .object({
    name: text('auth.validation.enterCompany'),
    /** Short name for addresses; the server makes one when empty. */
    slug: z
      .string()
      .trim()
      .max(60)
      .regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, { error: 'platform.create.errors.slug' }),
    timezone: z.string().min(1, { error: 'preferences.errors.timeZone' }),
    adminName: text('auth.validation.enterFullName'),
    ...phoneFields,
  })
  .superRefine(refinePhone)

export type OrganizationForm = z.infer<typeof organizationSchema>
