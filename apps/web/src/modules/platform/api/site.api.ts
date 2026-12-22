import { z } from 'zod'
import { ApiClient } from '@/services/api'

/** Text of a website page: nested groups and lists of strings, different for every page. */
export type SiteContent = { [key: string]: SiteValue }
export type SiteValue = string | number | boolean | null | SiteValue[] | SiteContent

export const SITE_LOCALES = ['en', 'ar'] as const
export type SiteLocale = (typeof SITE_LOCALES)[number]

/** An empty PHP array arrives as `[]` instead of `{}`. */
const content = z
  .record(z.string(), z.json())
  .nullish()
  .catch(null)
  .transform((value) => (value ?? {}) as SiteContent)

const sitePageSchema = z.object({
  page: z.string(),
  locale: z.string(),
  content,
  /** null = never edited (the default text is used). */
  updated_at: z.string().nullish(),
  default: content.optional(),
})
export type SitePage = z.infer<typeof sitePageSchema>

const pagePath = (page: string, locale: SiteLocale) =>
  `/platform/site/${encodeURIComponent(page)}/${locale}`

export const siteApi = {
  /** Names of the pages whose text can be edited. */
  async pages(): Promise<string[]> {
    const items = await ApiClient.get('/platform/site', {
      schema: z.array(z.object({ page: z.string() }).loose()),
    })
    return items.map(({ page }) => page)
  },
  page(page: string, locale: SiteLocale): Promise<SitePage> {
    return ApiClient.get(pagePath(page, locale), { schema: sitePageSchema })
  },
  save(page: string, locale: SiteLocale, text: SiteContent): Promise<SitePage> {
    return ApiClient.put(pagePath(page, locale), { content: text }, { schema: sitePageSchema })
  },
  /** Back to the default text. */
  reset(page: string, locale: SiteLocale): Promise<SitePage> {
    return ApiClient.delete(pagePath(page, locale), { schema: sitePageSchema })
  },
}
