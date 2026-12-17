import type { RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import type { DashboardRouteHandle } from '@/shared/components/templates'
import { StudentLayout } from './components/StudentLayout'
import { MyAttendancePage } from './pages/MyAttendancePage'
import { MySchedulePage } from './pages/MySchedulePage'
import { StudentHomePage } from './pages/StudentHomePage'
import { StudentMessagesPage } from './pages/StudentMessagesPage'
import { StudentOfficePage } from './pages/StudentOfficePage'
import { StudentPreferencesPage } from './pages/StudentPreferencesPage'
import { StudentRecordingsPage } from './pages/StudentRecordingsPage'

const page = (titleKey: string): DashboardRouteHandle => ({ titleKey })
const dashboard = page('dashboard.title')

// Guarded in app/router/router.tsx: signed in + Student role in the active organization.
export const studentRoutes: RouteObject[] = [
  {
    element: <StudentLayout />,
    children: [
      { path: paths.student.home, element: <StudentHomePage />, handle: page('dashboard.myDay') },
      { path: paths.student.office, element: <StudentOfficePage />, handle: dashboard },
      { path: paths.student.messages, element: <StudentMessagesPage />, handle: dashboard },
      { path: paths.student.schedule, element: <MySchedulePage />, handle: dashboard },
      { path: paths.student.attendance, element: <MyAttendancePage />, handle: dashboard },
      { path: paths.student.recordings, element: <StudentRecordingsPage />, handle: dashboard },
      { path: paths.student.preferences, element: <StudentPreferencesPage />, handle: dashboard },
    ],
  },
]
