import { LogIn } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { NavGroup } from '@/shared/types/navigation'
import { buttonVariants } from '../../atoms'
import {
  DriveStatusCard,
  NotificationButton,
  OrgSwitcher,
  SidebarAccount,
  ThemeToggle,
  UserChip,
} from '../../molecules'
import { DashboardLayout } from '../DashboardLayout'

export interface MemberDashboardLayoutProps {
  navGroups: NavGroup[]
  user: { name: string; role: string }
  organization: { name: string; timezone: string }
  /** Drive folder recordings upload to (sidebar card). */
  driveFolder: string
  /** Where "Enter office" goes. */
  officePath: string
  notifications: number
  /** Top bar status before "Enter office", e.g. a TopbarPill. */
  status?: ReactNode
}

/** Mentor and student shell: DashboardLayout with org switcher, Drive card and "Enter office". */
export function MemberDashboardLayout({
  navGroups,
  user,
  organization,
  driveFolder,
  officePath,
  notifications,
  status,
}: MemberDashboardLayoutProps) {
  const { t } = useTranslation()

  return (
    <DashboardLayout
      navGroups={navGroups}
      sidebarHeader={
        <OrgSwitcher name={organization.name} role={user.role} timezone={organization.timezone} />
      }
      sidebarFooter={
        <>
          <DriveStatusCard folder={driveFolder} />
          <SidebarAccount name={user.name} caption={user.role} />
        </>
      }
      topbarActions={
        <>
          {status}
          <Link
            to={officePath}
            className={buttonVariants({
              size: 'md',
              className: 'hidden px-3 text-body-1 sm:inline-flex',
            })}
          >
            <LogIn aria-hidden="true" className="rtl:rotate-180" />
            {t('dashboard.enterOffice')}
          </Link>
          <ThemeToggle />
          <NotificationButton unread={notifications} />
          <UserChip name={user.name} caption={user.role} className="hidden md:flex" />
        </>
      }
    />
  )
}
