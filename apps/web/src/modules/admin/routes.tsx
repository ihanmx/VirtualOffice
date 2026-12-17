import type { RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import { ComingSoon } from '@/shared/components/molecules'
import type { DashboardRouteHandle } from '@/shared/components/templates'
import { AdminLayout } from './components/AdminLayout'
import { AccessLinksPage } from './pages/AccessLinksPage'
import { AdminOverviewPage } from './pages/AdminOverviewPage'
import { AuditLogPage } from './pages/AuditLogPage'
import { BillingPage } from './pages/BillingPage'
import { MembersPage } from './pages/MembersPage'
import { MessagesPage } from './pages/MessagesPage'
import { ReportsPage } from './pages/ReportsPage'
import { RecordingsPage } from './pages/RecordingsPage'
import { RoomsPage } from './pages/RoomsPage'
import { SchedulesPage } from './pages/SchedulesPage'
import { StudentsPage } from './pages/StudentsPage'
import { TodayAttendancePage } from './pages/TodayAttendancePage'
import { VirtualOfficePage } from './pages/VirtualOfficePage'

const page = (titleKey: string): DashboardRouteHandle => ({ titleKey })

/** Admin pages not built yet: route exists, shows the placeholder. */
const PLANNED: [string, string][] = [[paths.admin.preferences, 'admin.nav.preferences']]

// TODO(auth): wrap in a role guard (Org Admin) when the API is connected.
export const adminRoutes: RouteObject[] = [
  {
    element: <AdminLayout />,
    children: [
      { path: paths.admin.overview, element: <AdminOverviewPage />, handle: page('admin.title') },
      { path: paths.admin.office, element: <VirtualOfficePage />, handle: page('admin.title') },
      { path: paths.admin.messages, element: <MessagesPage />, handle: page('admin.title') },
      {
        path: paths.admin.attendanceToday,
        element: <TodayAttendancePage />,
        handle: page('admin.title'),
      },
      { path: paths.admin.schedules, element: <SchedulesPage />, handle: page('admin.title') },
      { path: paths.admin.reports, element: <ReportsPage />, handle: page('admin.title') },
      { path: paths.admin.members, element: <MembersPage />, handle: page('admin.title') },
      { path: paths.admin.students, element: <StudentsPage />, handle: page('admin.title') },
      { path: paths.admin.rooms, element: <RoomsPage />, handle: page('admin.title') },
      { path: paths.admin.recordings, element: <RecordingsPage />, handle: page('admin.title') },
      { path: paths.admin.accessLinks, element: <AccessLinksPage />, handle: page('admin.title') },
      { path: paths.admin.auditLog, element: <AuditLogPage />, handle: page('admin.title') },
      { path: paths.admin.billing, element: <BillingPage />, handle: page('admin.title') },
      ...PLANNED.map(([path, titleKey]) => ({
        path,
        element: <ComingSoon />,
        handle: page(titleKey),
      })),
    ],
  },
]
