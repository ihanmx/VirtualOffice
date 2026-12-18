import { useTranslation } from 'react-i18next'
import { paths } from '@/app/router/paths'
import { useDashboardAccount } from '@/modules/auth'
import { NotificationsBell } from '@/modules/notifications'
import { TopbarPill } from '@/shared/components/molecules'
import { MemberDashboardLayout } from '@/shared/components/templates'
import { formatClock } from '@/shared/utils/dates'
import { mentorMock } from '../../utils/mentor.mock'
import { mentorNavigation } from '../../utils/mentor.navigation'

/** Mentor dashboard shell: the shared member shell with the mentor menu and session time. */
export function MentorLayout() {
  const { t, i18n } = useTranslation()
  const account = useDashboardAccount()

  return (
    <MemberDashboardLayout
      navGroups={mentorNavigation}
      account={account}
      driveFolder={mentorMock.driveFolder}
      officePath={paths.mentor.office}
      notifications={<NotificationsBell />}
      status={
        <TopbarPill>
          {t('mentor.yourSession', {
            time: formatClock(mentorMock.nextSessionAt, i18n.language),
          })}
        </TopbarPill>
      }
    />
  )
}
