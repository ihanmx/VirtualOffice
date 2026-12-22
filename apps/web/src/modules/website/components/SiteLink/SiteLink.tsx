import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { isAppLink, isSiteLink } from '../../utils/siteLinks'

export interface SiteLinkProps {
  to: string
  className?: string
  children: ReactNode
}

/** A link from the backend's content: an email address, a phone number or a known page, otherwise nothing. */
export function SiteLink({ to, className, children }: SiteLinkProps) {
  if (isAppLink(to)) {
    return (
      <a href={to} className={className}>
        {children}
      </a>
    )
  }
  if (!isSiteLink(to)) return null
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  )
}
