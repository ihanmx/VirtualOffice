import type { RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import { ComingSoon } from '@/shared/components/molecules'
import type { DashboardRouteHandle } from '@/shared/components/templates'
import { StudentLayout } from './components/StudentLayout'
import { MyAttendancePage } from './pages/MyAttendancePage'
import { MySchedulePage } from './pages/MySchedulePage'
import { StudentMessagesPage } from './pages/StudentMessagesPage'
import { StudentOfficePage } from './pages/StudentOfficePage'
import { StudentPreferencesPage } from './pages/StudentPreferencesPage'
import { StudentRecordingsPage } from './pages/StudentRecordingsPage'

const page = (titleKey: string): DashboardRouteHandle => ({ titleKey })
const dashboard = page('dashboard.title')

/** Student pages not built yet: route exists, shows the placeholder. */
const PLANNED: [string, DashboardRouteHandle][] = [[paths.student.home, page('dashboard.myDay')]]

// TODO(auth): wrap in a role guard (Student) when the API is connected.
export const studentRoutes: RouteObject[] = [
  {
    element: <StudentLayout />,
    children: [
      { path: paths.student.office, element: <StudentOfficePage />, handle: dashboard },
      { path: paths.student.messages, element: <StudentMessagesPage />, handle: dashboard },
      { path: paths.student.schedule, element: <MySchedulePage />, handle: dashboard },
      { path: paths.student.attendance, element: <MyAttendancePage />, handle: dashboard },
      { path: paths.student.recordings, element: <StudentRecordingsPage />, handle: dashboard },
      { path: paths.student.preferences, element: <StudentPreferencesPage />, handle: dashboard },
      ...PLANNED.map(([path, handle]) => ({ path, element: <ComingSoon />, handle })),
    ],
  },
]
