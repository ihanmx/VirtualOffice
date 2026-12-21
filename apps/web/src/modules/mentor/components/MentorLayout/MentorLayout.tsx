import { useTranslation } from 'react-i18next'
import { paths } from '@/app/router/paths'
import { useCorrectionRequests } from '@/modules/attendance'
import { useDashboardAccount } from '@/modules/auth'
import { useUnreadMessages } from '@/modules/chat'
import { NotificationsBell } from '@/modules/notifications'
import { useNextSession } from '@/modules/schedule'
import { TopbarPill } from '@/shared/components/molecules'
import { MemberDashboardLayout } from '@/shared/components/templates'
import { formatClock } from '@/shared/utils/dates'
import { withNavBadges } from '@/shared/utils/navigation'
import { mentorNavigation } from '../../utils/mentor.navigation'

/** Mentor dashboard shell: the shared member shell with the mentor menu and session time. */
export function MentorLayout() {
  const { t, i18n } = useTranslation()
  const account = useDashboardAccount()
  const next = useNextSession()
  const unread = useUnreadMessages()
  const pendingRequests = useCorrectionRequests('pending').data?.length

  return (
    <MemberDashboardLayout
      navGroups={withNavBadges(mentorNavigation, {
        [paths.mentor.messages]: unread,
        [paths.mentor.studentAttendance]: pendingRequests,
      })}
      account={account}
      officePath={paths.mentor.office}
      preferencesPath={paths.mentor.preferences}
      notifications={<NotificationsBell />}
      status={
        next?.isToday ? (
          <TopbarPill>
            {t('mentor.yourSession', { time: formatClock(next.clock, i18n.language) })}
          </TopbarPill>
        ) : undefined
      }
    />
  )
}
