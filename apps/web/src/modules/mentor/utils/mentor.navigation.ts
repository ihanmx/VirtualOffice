import {
  CalendarDays,
  CircleCheck,
  House,
  ListChecks,
  Map,
  MessageCircle,
  Settings,
  Video,
} from 'lucide-react'
import { paths } from '@/app/router/paths'
import type { NavGroup } from '@/shared/types/navigation'

/** Mentor sidebar menu — source: docs/ui/03-mentor-dashboard. Count pills are added by the layout. */
export const mentorNavigation: NavGroup[] = [
  {
    items: [
      { to: paths.mentor.home, labelKey: 'mentor.nav.home', icon: House, end: true },
      { to: paths.mentor.office, labelKey: 'dashboard.nav.office', icon: Map },
      {
        to: paths.mentor.messages,
        labelKey: 'dashboard.nav.messages',
        icon: MessageCircle,
      },
    ],
  },
  {
    labelKey: 'mentor.nav.groups.work',
    items: [
      { to: paths.mentor.sessions, labelKey: 'mentor.nav.sessions', icon: CalendarDays },
      {
        to: paths.mentor.studentAttendance,
        labelKey: 'mentor.nav.studentAttendance',
        icon: ListChecks,
      },
      { to: paths.mentor.recordings, labelKey: 'dashboard.nav.recordings', icon: Video },
    ],
  },
  {
    labelKey: 'dashboard.nav.groups.account',
    items: [
      { to: paths.mentor.myAttendance, labelKey: 'dashboard.nav.myAttendance', icon: CircleCheck },
      { to: paths.mentor.preferences, labelKey: 'dashboard.nav.preferences', icon: Settings },
    ],
  },
]
