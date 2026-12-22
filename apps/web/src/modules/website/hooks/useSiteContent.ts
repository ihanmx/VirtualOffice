import { useQuery } from '@tanstack/react-query'
import type { z } from 'zod'
import { fetchSiteContent, siteContentKey, type SitePage } from '../api/website.api'
import { useApiLocale } from './useApiLocale'

/** The text of one website page in this language, as the platform admins wrote it. */
export function useSiteContent<T>(page: SitePage, schema: z.ZodType<T>) {
  const locale = useApiLocale()
  return useQuery({
    queryKey: siteContentKey(page, locale),
    queryFn: () => fetchSiteContent(page, locale, schema),
    staleTime: 60 * 60_000,
  })
}
