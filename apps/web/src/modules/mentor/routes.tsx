import type { RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import { ComingSoon } from '@/shared/components/molecules'
import type { DashboardRouteHandle } from '@/shared/components/templates'
import { MentorLayout } from './components/MentorLayout'
import { MentorHomePage } from './pages/MentorHomePage'
import { MentorMessagesPage } from './pages/MentorMessagesPage'
import { MentorOfficePage } from './pages/MentorOfficePage'
import { MentorRecordingsPage } from './pages/MentorRecordingsPage'
import { MyAttendancePage } from './pages/MyAttendancePage'
import { MySessionsPage } from './pages/MySessionsPage'
import { StudentAttendancePage } from './pages/StudentAttendancePage'

const page = (titleKey: string): DashboardRouteHandle => ({ titleKey })

/** Mentor pages not built yet: route exists, shows the placeholder. */
const PLANNED: [string, string][] = [[paths.mentor.preferences, 'dashboard.title']]

// TODO(auth): wrap in a role guard (Mentor) when the API is connected.
export const mentorRoutes: RouteObject[] = [
  {
    element: <MentorLayout />,
    children: [
      { path: paths.mentor.home, element: <MentorHomePage />, handle: page('mentor.myDay') },
      { path: paths.mentor.office, element: <MentorOfficePage />, handle: page('dashboard.title') },
      {
        path: paths.mentor.messages,
        element: <MentorMessagesPage />,
        handle: page('dashboard.title'),
      },
      { path: paths.mentor.sessions, element: <MySessionsPage />, handle: page('dashboard.title') },
      {
        path: paths.mentor.studentAttendance,
        element: <StudentAttendancePage />,
        handle: page('dashboard.title'),
      },
      {
        path: paths.mentor.recordings,
        element: <MentorRecordingsPage />,
        handle: page('dashboard.title'),
      },
      {
        path: paths.mentor.myAttendance,
        element: <MyAttendancePage />,
        handle: page('dashboard.title'),
      },
      ...PLANNED.map(([path, titleKey]) => ({
        path,
        element: <ComingSoon />,
        handle: page(titleKey),
      })),
    ],
  },
]
