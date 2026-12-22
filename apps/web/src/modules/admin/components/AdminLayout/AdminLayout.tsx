import { Building2, LogIn, Settings, Tag, UserPlus, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { useCorrectionRequests } from '@/modules/attendance'
import { useDashboardAccount, useSession } from '@/modules/auth'
import { useUnreadMessages } from '@/modules/chat'
import { NotificationsBell } from '@/modules/notifications'
import { useDriveFolder } from '@/modules/recordings'
import { buttonVariants } from '@/shared/components/atoms'
import {
  AccountMenu,
  DriveStatusCard,
  OrgSwitcher,
  SidebarAccount,
  ThemeToggle,
} from '@/shared/components/molecules'
import { DashboardLayout } from '@/shared/components/templates'
import { withNavBadges } from '@/shared/utils/navigation'
import { usePendingSupportAccess } from '../../hooks/useSupportAccess'
import { adminNavigation } from '../../utils/admin.navigation'
import { AdminSearch } from '../AdminSearch'

/** Admin dashboard shell: shared DashboardLayout configured with the admin menu and actions. */
export function AdminLayout() {
  const { t } = useTranslation()
  const account = useDashboardAccount()
  const { user } = account
  const isPlatformAdmin = useSession().user?.isPlatformAdmin
  const driveFolder = useDriveFolder()
  const unread = useUnreadMessages()
  const pendingReviews = useCorrectionRequests('pending').data?.length
  const supportRequests = usePendingSupportAccess()
  const navigate = useNavigate()
  const go = (to: string) => () => void navigate(to)

  return (
    <DashboardLayout
      navGroups={withNavBadges(adminNavigation, {
        [paths.admin.messages]: unread,
        [paths.admin.attendanceToday]: pendingReviews,
        [paths.admin.supportAccess]: supportRequests,
      })}
      sidebarHeader={
        <OrgSwitcher
          organizations={account.organizations}
          activeId={account.activeOrganizationId}
          onSwitch={account.onSwitchOrganization}
          actions={[
            {
              label: t('admin.orgMenu.settings'),
              icon: Settings,
              onSelect: go(paths.admin.preferences),
            },
            { label: t('admin.nav.members'), icon: Users, onSelect: go(paths.admin.members) },
            {
              label: t('admin.members.invite'),
              icon: UserPlus,
              onSelect: go(`${paths.admin.members}?invite=1`),
            },
            { label: t('admin.nav.billing'), icon: Tag, onSelect: go(paths.admin.billing) },
          ]}
        />
      }
      sidebarFooter={
        <>
          <DriveStatusCard folder={driveFolder} />
          <SidebarAccount name={user.name} caption={user.role} onSignOut={account.onSignOut} />
        </>
      }
      topbarActions={
        <>
          <AdminSearch className="hidden w-75 xl:flex" />
          <Link
            to={paths.admin.office}
            className={buttonVariants({
              size: 'md',
              className: 'hidden px-4 sm:inline-flex',
            })}
          >
            <LogIn aria-hidden="true" className="rtl:rotate-180" />
            {t('dashboard.enterOffice')}
          </Link>
          <ThemeToggle />
          <NotificationsBell />
          <AccountMenu
            name={user.name}
            caption={user.role}
            onSignOut={account.onSignOut}
            actions={[
              {
                label: t('dashboard.nav.preferences'),
                icon: Settings,
                onSelect: go(paths.admin.preferences),
              },
              ...(isPlatformAdmin
                ? [
                    {
                      label: t('platform.title'),
                      icon: Building2,
                      onSelect: go(paths.platform.overview),
                    },
                  ]
                : []),
            ]}
          />
        </>
      }
    />
  )
}
