import type { RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import type { DashboardRouteHandle } from '@/shared/components/templates'
import { AdminLayout } from './components/AdminLayout'
import { AccessLinksPage } from './pages/AccessLinksPage'
import { AdminOverviewPage } from './pages/AdminOverviewPage'
import { AuditLogPage } from './pages/AuditLogPage'
import { BillingPage } from './pages/BillingPage'
import { MembersPage } from './pages/MembersPage'
import { MessagesPage } from './pages/MessagesPage'
import { PreferencesPage } from './pages/PreferencesPage'
import { ReportsPage } from './pages/ReportsPage'
import { RecordingsPage } from './pages/RecordingsPage'
import { RoomsPage } from './pages/RoomsPage'
import { SchedulesPage } from './pages/SchedulesPage'
import { StudentsPage } from './pages/StudentsPage'
import { SupportAccessPage } from './pages/SupportAccessPage'
import { TeamsPage } from './pages/TeamsPage'
import { TodayAttendancePage } from './pages/TodayAttendancePage'
import { VirtualOfficePage } from './pages/VirtualOfficePage'

const page = (titleKey: string): DashboardRouteHandle => ({ titleKey })

// Guarded in app/router/router.tsx: signed in + Org Admin role in the active organization.
export const adminRoutes: RouteObject[] = [
  {
    element: <AdminLayout />,
    children: [
      {
        path: paths.admin.overview,
        element: <AdminOverviewPage />,
        handle: page('dashboard.title'),
      },
      { path: paths.admin.office, element: <VirtualOfficePage />, handle: page('dashboard.title') },
      { path: paths.admin.messages, element: <MessagesPage />, handle: page('dashboard.title') },
      {
        path: paths.admin.attendanceToday,
        element: <TodayAttendancePage />,
        handle: page('dashboard.title'),
      },
      { path: paths.admin.schedules, element: <SchedulesPage />, handle: page('dashboard.title') },
      { path: paths.admin.reports, element: <ReportsPage />, handle: page('dashboard.title') },
      { path: paths.admin.members, element: <MembersPage />, handle: page('dashboard.title') },
      { path: paths.admin.teams, element: <TeamsPage />, handle: page('dashboard.title') },
      { path: paths.admin.students, element: <StudentsPage />, handle: page('dashboard.title') },
      { path: paths.admin.rooms, element: <RoomsPage />, handle: page('dashboard.title') },
      {
        path: paths.admin.recordings,
        element: <RecordingsPage />,
        handle: page('dashboard.title'),
      },
      {
        path: paths.admin.accessLinks,
        element: <AccessLinksPage />,
        handle: page('dashboard.title'),
      },
      { path: paths.admin.auditLog, element: <AuditLogPage />, handle: page('dashboard.title') },
      {
        path: paths.admin.supportAccess,
        element: <SupportAccessPage />,
        handle: page('dashboard.title'),
      },
      { path: paths.admin.billing, element: <BillingPage />, handle: page('dashboard.title') },
      {
        path: paths.admin.preferences,
        element: <PreferencesPage />,
        handle: page('dashboard.title'),
      },
    ],
  },
]
