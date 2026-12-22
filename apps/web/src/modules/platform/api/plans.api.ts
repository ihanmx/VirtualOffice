import { z } from 'zod'
import { ApiClient } from '@/services/api'

const wordingSchema = z
  .object({
    name: z.string().nullish(),
    blurb: z.string().nullish(),
    badge: z.string().nullish(),
    highlights: z.array(z.string()).nullish(),
    cta: z.object({ label: z.string().nullish(), to: z.string().nullish() }).loose().nullish(),
  })
  .loose()
export type PlanWording = z.infer<typeof wordingSchema>

const limit = z.coerce.number().nullish()

/** A plan as platform admins see it. Prices are in cents per seat per month; no limit = null. */
const planSchema = z
  .object({
    key: z.string(),
    price: z.coerce.number(),
    seats: limit,
    workspaces: limit,
    rooms: limit,
    storage_gb: limit,
    guest_minutes: limit,
    features: z.array(z.string()).nullish(),
    /** The pricing card's text by language: `{ en: {…}, ar: {…} }`. */
    content: z.record(z.string(), wordingSchema).catch({}),
    active: z.boolean().default(true),
    sort: z.coerce.number().default(0),
  })
  .loose()
export type PlatformPlan = z.infer<typeof planSchema>

export const PLAN_LIMITS = ['seats', 'workspaces', 'rooms', 'storage_gb', 'guest_minutes'] as const
export type PlanLimit = (typeof PLAN_LIMITS)[number]

export type PlanBody = {
  price: number
  features: string[]
  active: boolean
  sort: number
} & Record<PlanLimit, number | null> & { content: Record<string, PlanWording> }

export interface PlanList {
  plans: PlatformPlan[]
  currency: string
  /** Every feature a plan can have, when the API lists them. */
  features: string[]
}

const PLANS = '/platform/plans'
const planPath = (key: string) => `${PLANS}/${encodeURIComponent(key)}`

export const plansApi = {
  /** Every plan, also the ones no longer sold. */
  async list(): Promise<PlanList> {
    const { items, meta } = await ApiClient.getPaginated(PLANS, { schema: planSchema })
    return {
      plans: items,
      currency: typeof meta.currency === 'string' ? meta.currency : 'USD',
      features: z.array(z.string()).catch([]).parse(meta.features),
    }
  },
  create(body: PlanBody & { key: string }): Promise<PlatformPlan> {
    return ApiClient.post(PLANS, body, { schema: planSchema })
  },
  /** Plans are never deleted: `active: false` takes one off sale. */
  change(key: string, body: Partial<PlanBody>): Promise<PlatformPlan> {
    return ApiClient.patch(planPath(key), body, { schema: planSchema })
  },
}
