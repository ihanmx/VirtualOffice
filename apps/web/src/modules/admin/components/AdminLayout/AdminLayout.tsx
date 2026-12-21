import { LogIn } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { useCorrectionRequests } from '@/modules/attendance'
import { useDashboardAccount } from '@/modules/auth'
import { useUnreadMessages } from '@/modules/chat'
import { NotificationsBell } from '@/modules/notifications'
import { useDriveFolder } from '@/modules/recordings'
import { buttonVariants } from '@/shared/components/atoms'
import {
  DriveStatusCard,
  OrgSwitcher,
  SearchField,
  SidebarAccount,
  ThemeToggle,
  UserChip,
} from '@/shared/components/molecules'
import { DashboardLayout } from '@/shared/components/templates'
import { withNavBadges } from '@/shared/utils/navigation'
import { adminNavigation } from '../../utils/admin.navigation'

/** Admin dashboard shell: shared DashboardLayout configured with the admin menu and actions. */
export function AdminLayout() {
  const { t } = useTranslation()
  const account = useDashboardAccount()
  const { user } = account
  const driveFolder = useDriveFolder()
  const unread = useUnreadMessages()
  const pendingReviews = useCorrectionRequests('pending').data?.length

  return (
    <DashboardLayout
      navGroups={withNavBadges(adminNavigation, {
        [paths.admin.messages]: unread,
        [paths.admin.attendanceToday]: pendingReviews,
      })}
      sidebarHeader={
        <OrgSwitcher
          organizations={account.organizations}
          activeId={account.activeOrganizationId}
          onSwitch={account.onSwitchOrganization}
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
          <SearchField
            aria-label={t('dashboard.search')}
            placeholder={t('dashboard.search')}
            shortcut="⌘K"
            className="hidden w-75 xl:flex"
          />
          <Link
            to={paths.admin.office}
            className={buttonVariants({
              size: 'md',
              className: 'hidden px-3 text-body-1 sm:inline-flex',
            })}
          >
            <LogIn aria-hidden="true" className="rtl:rotate-180" />
            {t('dashboard.enterOffice')}
          </Link>
          <ThemeToggle />
          <NotificationsBell />
          <UserChip name={user.name} caption={user.role} className="hidden md:flex" />
        </>
      }
    />
  )
}
