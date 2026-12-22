import { House } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { homeForRole, useDashboardAccount, useSession } from '@/modules/auth'
import { AccountMenu, SidebarAccount, ThemeToggle } from '@/shared/components/molecules'
import { DashboardLayout } from '@/shared/components/templates'
import { withNavBadges } from '@/shared/utils/navigation'
import { useOpenMessageCount } from '../../hooks/useContactMessages'
import { useNewRequestAlerts } from '../../hooks/useNewRequestAlerts'
import { useOrganizations } from '../../hooks/useOrganizations'
import { platformNavigation } from '../../utils/platform.navigation'
import { PlatformNotifications } from '../PlatformNotifications'

/** Platform admin shell: the shared DashboardLayout, with what waits for an answer. */
export function PlatformLayout() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user, onSignOut } = useDashboardAccount()
  const { role } = useSession()
  const pending = useOrganizations('pending').data
  const openMessages = useOpenMessageCount()
  useNewRequestAlerts(pending)

  const caption = t('roles.super_admin')
  return (
    <DashboardLayout
      navGroups={withNavBadges(platformNavigation, {
        [paths.platform.organizations]: pending?.length,
        [paths.platform.messages]: openMessages,
      })}
      sidebarFooter={<SidebarAccount name={user.name} caption={caption} onSignOut={onSignOut} />}
      topbarActions={
        <>
          <ThemeToggle />
          <PlatformNotifications />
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
