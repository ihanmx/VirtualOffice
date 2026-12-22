import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { siteContentKey } from '@/modules/website'
import { platformKeys } from '../api/platform.api'
import { siteApi, type SiteContent, type SiteLocale, type SitePage } from '../api/site.api'

/** Names of the website pages with editable text. */
export function useSitePages() {
  return useQuery({
    queryKey: platformKeys.site,
    queryFn: siteApi.pages,
    // The list is part of the backend's code.
    staleTime: Infinity,
  })
}

/** One page's text in one language: read, save, back to the default. */
export function useSitePage(page: string | undefined, locale: SiteLocale) {
  const queryClient = useQueryClient()
  const queryKey = [...platformKeys.site, page, locale]
  const query = useQuery({
    queryKey,
    queryFn: () => siteApi.page(page!, locale),
    enabled: !!page,
  })
  // The answers don't repeat the default text: keep the one already loaded.
  const store = (saved: SitePage) => {
    queryClient.setQueryData<SitePage>(queryKey, (old) => ({
      ...saved,
      default: saved.default ?? old?.default,
    }))
    // The website itself, when this browser already loaded the old text.
    void queryClient.invalidateQueries({ queryKey: siteContentKey(page!, locale) })
  }

  const save = useMutation({
    mutationFn: (content: SiteContent) => siteApi.save(page!, locale, content),
    onSuccess: store,
    // The button shows the progress.
    meta: { pending: false, success: 'feedback.platform.siteSaved' },
  })
  const reset = useMutation({
    mutationFn: () => siteApi.reset(page!, locale),
    onSuccess: store,
    meta: { pending: false, error: false, success: 'feedback.platform.siteReset' },
  })
  return { query, save, reset }
}
