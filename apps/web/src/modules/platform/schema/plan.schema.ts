import { z } from 'zod'

const LIMIT_MAX = 10_000_000

/** A whole number, or empty for "unlimited". */
const limit = z
  .string()
  .trim()
  .refine((value) => value === '' || (/^\d+$/.test(value) && Number(value) <= LIMIT_MAX), {
    error: 'platform.plans.errors.limit',
  })

const wording = z.object({
  name: z.string().trim().min(1, { error: 'platform.plans.errors.name' }),
  blurb: z.string().trim(),
  badge: z.string().trim(),
  /** One per line. */
  highlights: z.string(),
  ctaLabel: z.string().trim().min(1, { error: 'platform.plans.errors.ctaLabel' }),
  ctaTo: z.string().trim().min(1, { error: 'platform.plans.errors.ctaTo' }),
})

/** Create or edit a plan. Numbers stay text while typing; messages are i18n keys. */
export const planSchema = z.object({
  key: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+([_-][a-z0-9]+)*$/, { error: 'platform.plans.errors.key' }),
  /** Per seat per month, in whole currency units ("8" or "8.50"). */
  price: z
    .string()
    .trim()
    .regex(/^\d{1,6}(\.\d{1,2})?$/, { error: 'platform.plans.errors.price' }),
  seats: limit,
  workspaces: limit,
  rooms: limit,
  storage_gb: limit,
  guest_minutes: limit,
  features: z.array(z.string()),
  sort: z
    .string()
    .trim()
    .regex(/^(\d{1,3}|1000)$/, { error: 'platform.plans.errors.sort' }),
  active: z.boolean(),
  en: wording,
  ar: wording,
})

export type PlanForm = z.infer<typeof planSchema>
export type WordingForm = PlanForm['en']
