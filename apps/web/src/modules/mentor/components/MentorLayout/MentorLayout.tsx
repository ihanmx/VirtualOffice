import { parse } from 'date-fns'
import { LogIn } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { buttonVariants } from '@/shared/components/atoms'
import {
  DriveStatusCard,
  NotificationButton,
  OrgSwitcher,
  SidebarAccount,
  ThemeToggle,
  UserChip,
} from '@/shared/components/molecules'
import { DashboardLayout } from '@/shared/components/templates'
import { mentorMock } from '../../utils/mentor.mock'
import { mentorNavigation } from '../../utils/mentor.navigation'

/** Any fixed day: only the time of day is shown. */
const TIME_ONLY_DAY = new Date(2000, 0, 1)

/** Mentor dashboard shell: shared DashboardLayout configured with the mentor menu and actions. */
export function MentorLayout() {
  const { t, i18n } = useTranslation()
  const { user, organization } = mentorMock
  const sessionAt = new Intl.DateTimeFormat(i18n.language, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(parse(mentorMock.nextSessionAt, 'HH:mm', TIME_ONLY_DAY))

  return (
    <DashboardLayout
      navGroups={mentorNavigation}
      sidebarHeader={
        <OrgSwitcher name={organization.name} role={user.role} timezone={organization.timezone} />
      }
      sidebarFooter={
        <>
          <DriveStatusCard folder={mentorMock.driveFolder} />
          <SidebarAccount name={user.name} caption={user.role} />
        </>
      }
      topbarActions={
        <>
          <span className="hidden items-center gap-2 rounded-full bg-background-primary px-3 py-1.5 text-body-3 font-medium text-fg-primary xl:inline-flex">
            <span aria-hidden="true" className="size-2 rounded-full bg-current" />
            {t('mentor.yourSession', { time: sessionAt })}
          </span>
          <Link
            to={paths.mentor.office}
            className={buttonVariants({
              size: 'md',
              className: 'hidden px-3 text-body-1 sm:inline-flex',
            })}
          >
            <LogIn aria-hidden="true" className="rtl:rotate-180" />
            {t('dashboard.enterOffice')}
          </Link>
          <ThemeToggle />
          <NotificationButton unread={mentorMock.notifications} />
          <UserChip name={user.name} caption={user.role} className="hidden md:flex" />
        </>
      }
    />
  )
}
