import { CalendarDays, House, ListChecks, Map, MessageCircle, Settings, Video } from 'lucide-react'
import { paths } from '@/app/router/paths'
import type { NavGroup } from '@/shared/types/navigation'
import { studentMock } from './student.mock'

/** Student sidebar menu — source: docs/ui/04-student-dashboard. Badges come from mock data for now. */
export const studentNavigation: NavGroup[] = [
  {
    items: [
      { to: paths.student.home, labelKey: 'dashboard.nav.overview', icon: House, end: true },
      { to: paths.student.office, labelKey: 'student.nav.office', icon: Map },
      {
        to: paths.student.messages,
        labelKey: 'dashboard.nav.messages',
        icon: MessageCircle,
        badge: studentMock.unreadMessages,
      },
    ],
  },
  {
    labelKey: 'student.nav.groups.studies',
    items: [
      { to: paths.student.schedule, labelKey: 'student.nav.schedule', icon: CalendarDays },
      { to: paths.student.attendance, labelKey: 'dashboard.nav.myAttendance', icon: ListChecks },
      { to: paths.student.recordings, labelKey: 'dashboard.nav.recordings', icon: Video },
    ],
  },
  {
    labelKey: 'dashboard.nav.groups.account',
    items: [
      { to: paths.student.preferences, labelKey: 'dashboard.nav.preferences', icon: Settings },
    ],
  },
]
