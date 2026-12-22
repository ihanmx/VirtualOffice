import type { ReactNode } from 'react'
import { Link } from 'react-router'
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

export interface SiteLinkProps {
  to: string
  className?: string
  children: ReactNode
}

/** A link from the backend's content: an email address or a known page, otherwise nothing. */
export function SiteLink({ to, className, children }: SiteLinkProps) {
  if (to.startsWith('mailto:')) {
    return (
      <a href={to} className={className}>
        {children}
      </a>
    )
  }
  if (!KNOWN_PAGES.has(to)) return null
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  )
}
