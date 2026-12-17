import { useTranslation } from 'react-i18next'
import { paths } from '@/app/router/paths'
import { TopbarPill } from '@/shared/components/molecules'
import { MemberDashboardLayout } from '@/shared/components/templates'
import { studentMock } from '../../utils/student.mock'
import { studentNavigation } from '../../utils/student.navigation'

/** Student dashboard shell: the shared member shell with the student menu and next-session countdown. */
export function StudentLayout() {
  const { t } = useTranslation()

  return (
    <MemberDashboardLayout
      navGroups={studentNavigation}
      user={studentMock.user}
      organization={studentMock.organization}
      driveFolder={studentMock.driveFolder}
      officePath={paths.student.office}
      notifications={studentMock.notifications}
      status={
        <TopbarPill tone="warning">
          {t('student.sessionStartsIn', { count: studentMock.nextSessionInMin })}
        </TopbarPill>
      }
    />
  )
}
