import { LogIn } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { NavGroup } from '@/shared/types/navigation'
import { buttonVariants } from '../../atoms'
import {
  DriveStatusCard,
  OrgSwitcher,
  SidebarAccount,
  ThemeToggle,
  UserChip,
  type OrgOption,
} from '../../molecules'
import { DashboardLayout } from '../DashboardLayout'

/** The signed-in account shown in a dashboard shell (built by useDashboardAccount). */
export interface DashboardAccount {
  user: { name: string; role: string }
  organizations: OrgOption[]
  activeOrganizationId: string
  onSwitchOrganization: (organizationId: string) => void
  onSignOut: () => void
}

export interface MemberDashboardLayoutProps {
  navGroups: NavGroup[]
  account: DashboardAccount
  /** Drive folder recordings upload to (sidebar card); only admins may read it. */
  driveFolder?: string
  /** Where "Enter office" goes. */
  officePath: string
  /** The notifications bell (module component). */
  notifications: ReactNode
  /** Top bar status before "Enter office", e.g. a TopbarPill. */
  status?: ReactNode
}

/** Mentor and student shell: DashboardLayout with org switcher, Drive card and "Enter office". */
export function MemberDashboardLayout({
  navGroups,
  account,
  driveFolder,
  officePath,
  notifications,
  status,
}: MemberDashboardLayoutProps) {
  const { t } = useTranslation()
  const { user } = account

  return (
    <DashboardLayout
      navGroups={navGroups}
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
          {notifications}
          <UserChip name={user.name} caption={user.role} className="hidden md:flex" />
        </>
      }
    />
  )
}
