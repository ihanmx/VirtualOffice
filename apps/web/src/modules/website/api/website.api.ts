import { z } from 'zod'
import { ApiClient, sessionStrategy } from '@/services/api'

/** Public website endpoints (docs/api/backend/07-API-REFERENCE.md, "Public website"). */
export interface ContactRequest {
  name: string
  organization: string
  email: string
  phone: string | null
  team_size: string | null
  message: string
  locale: 'en' | 'ar'
}

export const websiteApi = {
  /** Stored for platform admins; at most 5 an hour per IP. */
  async contact(body: ContactRequest): Promise<void> {
    await sessionStrategy.prepareSignIn()
    await ApiClient.post('/contact', body)
  },
}

const planSchema = z
  .object({
    key: z.string(),
    name: z.string(),
    blurb: z.string().default(''),
    highlights: z.array(z.string()).default([]),
    cta: z.object({ to: z.string(), label: z.string() }).loose(),
    /** Cents per seat. */
    price_per_seat: z.object({ month: z.number(), year: z.number() }),
  })
  .loose()

export type PublicPlan = z.infer<typeof planSchema>

/** Active plans for the pricing cards, in the page's language (`meta.currency`). */
export async function fetchPlans(locale: 'en' | 'ar') {
  const page = await ApiClient.getPaginated('/plans', { params: { locale }, schema: planSchema })
  const meta = page.meta as { currency?: unknown }
  return { plans: page.items, currency: typeof meta.currency === 'string' ? meta.currency : 'USD' }
}

export type SitePage =
  'home' | 'features' | 'about' | 'pricing' | 'security' | 'help' | 'contact' | 'careers' | 'terms'

export const siteContentKey = (page: string, locale: 'en' | 'ar') => ['site', page, locale] as const

/** `GET /site/{page}`: `data.content`, in the shape the page's schema describes. */
export async function fetchSiteContent<T>(
  page: SitePage,
  locale: 'en' | 'ar',
  schema: z.ZodType<T>,
): Promise<T> {
  const response = await ApiClient.get(`/site/${page}`, {
    params: { locale },
    schema: z.object({ content: z.unknown() }),
  })
  const content = schema.safeParse(response.content)
  if (!content.success) throw new Error('Unexpected website content')
  return content.data
}
