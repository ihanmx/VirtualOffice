import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  /** i18n key of the label. */
  labelKey: string
  icon: LucideIcon
  /** Small count pill (unread messages, pending reviews…). */
  badge?: number
  /** Match the path exactly (for index routes like /admin). */
  end?: boolean
}

export interface NavGroup {
  /** i18n key of the group title; omit for the first, untitled group. */
  labelKey?: string
  items: NavItem[]
}
