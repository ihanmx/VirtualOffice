import { Building2, Globe, House, Inbox, KeyRound, Settings, ShieldCheck, Tag } from 'lucide-react'
import { paths } from '@/app/router/paths'
import type { NavGroup } from '@/shared/types/navigation'

/** Platform admin menu. Count pills are added by the layout. */
export const platformNavigation: NavGroup[] = [
  {
    items: [
      { to: paths.platform.overview, labelKey: 'platform.nav.overview', icon: House, end: true },
      { to: paths.platform.organizations, labelKey: 'platform.organizations', icon: Building2 },
      { to: paths.platform.messages, labelKey: 'platform.nav.messages', icon: Inbox },
    ],
  },
  {
    labelKey: 'platform.nav.groups.website',
    items: [
      { to: paths.platform.plans, labelKey: 'platform.nav.plans', icon: Tag },
      { to: paths.platform.website, labelKey: 'platform.nav.website', icon: Globe },
    ],
  },
  {
    labelKey: 'platform.nav.groups.control',
    items: [
      { to: paths.platform.supportAccess, labelKey: 'supportAccess.title', icon: KeyRound },
      { to: paths.platform.auditLog, labelKey: 'platform.nav.auditLog', icon: ShieldCheck },
      { to: paths.platform.settings, labelKey: 'platform.nav.settings', icon: Settings },
    ],
  },
]
