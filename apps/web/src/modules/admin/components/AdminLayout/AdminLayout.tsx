import { LogIn } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { buttonVariants } from '@/shared/components/atoms'
import {
  NotificationButton,
  SearchField,
  SidebarAccount,
  ThemeToggle,
  UserChip,
} from '@/shared/components/molecules'
import { DashboardLayout } from '@/shared/components/templates'
import { adminMock } from '../../utils/admin.mock'
import { adminNavigation } from '../../utils/admin.navigation'
import { DriveStatusCard } from '../DriveStatusCard'
import { OrgSwitcher } from '../OrgSwitcher'

/** Admin dashboard shell: shared DashboardLayout configured with the admin menu and actions. */
export function AdminLayout() {
  const { t } = useTranslation()
  const { user, organization } = adminMock

  return (
    <DashboardLayout
      navGroups={adminNavigation}
      sidebarHeader={
        <OrgSwitcher name={organization.name} role={user.role} timezone={organization.timezone} />
      }
      sidebarFooter={
        <>
          <DriveStatusCard folder={adminMock.driveFolder} />
          <SidebarAccount name={user.name} caption={user.role} />
        </>
      }
      topbarActions={
        <>
          <SearchField
            aria-label={t('admin.search')}
            placeholder={t('admin.search')}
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
            {t('admin.enterOffice')}
          </Link>
          <ThemeToggle />
          <NotificationButton unread={adminMock.notifications} />
          <UserChip name={user.name} caption={user.role} className="hidden md:flex" />
        </>
      }
    />
  )
}
