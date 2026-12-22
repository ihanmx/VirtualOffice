import {
  CalendarDays,
  ChartLine,
  DoorOpen,
  GraduationCap,
  House,
  KeyRound,
  Link2,
  ListChecks,
  Map,
  MessageCircle,
  Settings,
  ShieldCheck,
  Tag,
  Users,
  UsersRound,
  Video,
} from 'lucide-react'
import { paths } from '@/app/router/paths'
import type { NavGroup } from '@/shared/types/navigation'

/** Admin sidebar menu — source: docs/ui/02-admin-dashboard. Count pills are added by the layout. */
export const adminNavigation: NavGroup[] = [
  {
    items: [
      { to: paths.admin.overview, labelKey: 'dashboard.nav.overview', icon: House, end: true },
      { to: paths.admin.office, labelKey: 'dashboard.nav.office', icon: Map },
      {
        to: paths.admin.messages,
        labelKey: 'dashboard.nav.messages',
        icon: MessageCircle,
      },
    ],
  },
  {
    labelKey: 'admin.nav.groups.attendance',
    items: [
      {
        to: paths.admin.attendanceToday,
        labelKey: 'admin.nav.attendanceToday',
        icon: ListChecks,
      },
      { to: paths.admin.schedules, labelKey: 'admin.nav.schedules', icon: CalendarDays },
      { to: paths.admin.reports, labelKey: 'admin.nav.reports', icon: ChartLine },
    ],
  },
  {
    labelKey: 'admin.nav.groups.workspace',
    items: [
      { to: paths.admin.members, labelKey: 'admin.nav.members', icon: Users },
      { to: paths.admin.teams, labelKey: 'admin.nav.teams', icon: UsersRound },
      { to: paths.admin.students, labelKey: 'admin.nav.students', icon: GraduationCap },
      { to: paths.admin.rooms, labelKey: 'admin.nav.rooms', icon: DoorOpen },
      { to: paths.admin.recordings, labelKey: 'dashboard.nav.recordings', icon: Video },
      { to: paths.admin.accessLinks, labelKey: 'admin.nav.accessLinks', icon: Link2 },
    ],
  },
  {
    labelKey: 'admin.nav.groups.organization',
    items: [
      { to: paths.admin.auditLog, labelKey: 'admin.nav.auditLog', icon: ShieldCheck },
      { to: paths.admin.supportAccess, labelKey: 'supportAccess.title', icon: KeyRound },
      { to: paths.admin.billing, labelKey: 'admin.nav.billing', icon: Tag },
      { to: paths.admin.preferences, labelKey: 'dashboard.nav.preferences', icon: Settings },
    ],
  },
]
