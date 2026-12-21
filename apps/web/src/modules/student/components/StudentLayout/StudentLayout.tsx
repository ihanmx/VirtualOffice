import { useTranslation } from 'react-i18next'
import { paths } from '@/app/router/paths'
import { useDashboardAccount } from '@/modules/auth'
import { useUnreadMessages } from '@/modules/chat'
import { NotificationsBell } from '@/modules/notifications'
import { TopbarPill } from '@/shared/components/molecules'
import { MemberDashboardLayout } from '@/shared/components/templates'
import { withNavBadges } from '@/shared/utils/navigation'
import { useNextSession } from '@/modules/schedule'
import { studentNavigation } from '../../utils/student.navigation'

/** Show the countdown only this close to the start. */
const SOON_MIN = 60

/** Student dashboard shell: the shared member shell with the student menu and next-session countdown. */
export function StudentLayout() {
  const { t } = useTranslation()
  const account = useDashboardAccount()
  const next = useNextSession()
  const unread = useUnreadMessages()

  return (
    <MemberDashboardLayout
      navGroups={withNavBadges(studentNavigation, { [paths.student.messages]: unread })}
      account={account}
      officePath={paths.student.office}
      preferencesPath={paths.student.preferences}
      notifications={<NotificationsBell />}
      status={
        next && next.startsInMin > 0 && next.startsInMin <= SOON_MIN ? (
          <TopbarPill tone="warning">
            {t('student.sessionStartsIn', { count: next.startsInMin })}
          </TopbarPill>
        ) : undefined
      }
    />
  )
}
