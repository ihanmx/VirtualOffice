import { useTranslation } from 'react-i18next'
import { readList } from '@/shared/hooks/useTranslatedList'
import { siteTextSchemas, type SiteTextPage } from '../schema/siteText.schema'
import { isSiteLink } from '../utils/siteLinks'
import { useSiteContent } from './useSiteContent'

/**
 * The text of a website page by its key in our text files: as the platform admins wrote it, or the
 * built-in text while it loads, if it fails, and for what the backend does not have.
 * Every section of the page may call it: there is one request per page and language.
 */
export function useSiteText(page: SiteTextPage) {
  const { t } = useTranslation()
  const { data } = useSiteContent(page, siteTextSchemas[page])

  return {
    t: (key: string, options: Record<string, unknown> = {}): string => {
      const text = data?.[key]
      return typeof text === 'string' ? text : t(key, options)
    },
    /** `builtIn`: when our text files do not have this list as it is. */
    list: <T = string>(key: string, builtIn?: T[]): T[] =>
      (data?.[key] as T[] | undefined) ?? builtIn ?? readList<T>(t, key),
    /** Where a button goes; the built-in page when the content's link is not one we may open. */
    link: (key: string, builtIn: string): string => {
      const to = data?.[key]
      return isSiteLink(to) ? to : builtIn
    },
  }
}
