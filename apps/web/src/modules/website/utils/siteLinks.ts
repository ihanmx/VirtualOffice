import { paths } from '@/app/router/paths'

/** The pages a link written in the website content may open. */
const KNOWN_PAGES = new Set<string>([
  paths.home,
  paths.web.features,
  paths.web.about,
  paths.web.pricing,
  paths.web.security,
  paths.web.help,
  paths.web.contact,
  paths.web.careers,
  paths.web.terms,
  paths.auth.registerCompany,
  paths.auth.signIn,
])

/** Email addresses and phone numbers open another app, not a page. */
export const isAppLink = (to: string) => /^(mailto|tel):/.test(to)

/** A link from the content that is safe to show: an address, a number or a known page (`#part` too). */
export const isSiteLink = (to: unknown): to is string =>
  typeof to === 'string' && (isAppLink(to) || KNOWN_PAGES.has(to.split('#')[0]!))
