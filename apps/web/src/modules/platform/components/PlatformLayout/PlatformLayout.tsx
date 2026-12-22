import { Building2, House } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { homeForRole, useDashboardAccount, useSession } from '@/modules/auth'
import { AccountMenu, SidebarAccount, ThemeToggle } from '@/shared/components/molecules'
import { DashboardLayout } from '@/shared/components/templates'
import type { NavGroup } from '@/shared/types/navigation'
import { withNavBadges } from '@/shared/utils/navigation'
import { useNewRequestAlerts } from '../../hooks/useNewRequestAlerts'
import { useOrganizations } from '../../hooks/useOrganizations'

const navigation: NavGroup[] = [
  {
    items: [
      { to: paths.platform.organizations, labelKey: 'platform.organizations', icon: Building2 },
    ],
  },
]

/** Platform admin shell: the shared DashboardLayout, with the number of waiting companies. */
export function PlatformLayout() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user, onSignOut } = useDashboardAccount()
  const { role } = useSession()
  const pending = useOrganizations('pending').data
  useNewRequestAlerts(pending)

  const caption = t('roles.super_admin')
  return (
    <DashboardLayout
      navGroups={withNavBadges(navigation, { [paths.platform.organizations]: pending?.length })}
      sidebarFooter={<SidebarAccount name={user.name} caption={caption} onSignOut={onSignOut} />}
      topbarActions={
        <>
          <ThemeToggle />
          <AccountMenu
            name={user.name}
            caption={caption}
            onSignOut={onSignOut}
            // Some platform admins also work in an organization.
            actions={
              role
                ? [
                    {
                      label: t('platform.myDashboard'),
                      icon: House,
                      onSelect: () => void navigate(homeForRole(role)),
                    },
                  ]
                : []
            }
          />
        </>
      }
    />
  )
}
