import type { RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import type { DashboardRouteHandle } from '@/shared/components/templates'
import { MentorLayout } from './components/MentorLayout'
import { MentorHomePage } from './pages/MentorHomePage'
import { MentorMessagesPage } from './pages/MentorMessagesPage'
import { MentorOfficePage } from './pages/MentorOfficePage'
import { MentorPreferencesPage } from './pages/MentorPreferencesPage'
import { MentorRecordingsPage } from './pages/MentorRecordingsPage'
import { MyAttendancePage } from './pages/MyAttendancePage'
import { MySessionsPage } from './pages/MySessionsPage'
import { StudentAttendancePage } from './pages/StudentAttendancePage'

const page = (titleKey: string): DashboardRouteHandle => ({ titleKey })
const dashboard = page('dashboard.title')

// Guarded in app/router/router.tsx: signed in + Mentor role in the active organization.
export const mentorRoutes: RouteObject[] = [
  {
    element: <MentorLayout />,
    children: [
      { path: paths.mentor.home, element: <MentorHomePage />, handle: page('dashboard.myDay') },
      { path: paths.mentor.office, element: <MentorOfficePage />, handle: dashboard },
      { path: paths.mentor.messages, element: <MentorMessagesPage />, handle: dashboard },
      { path: paths.mentor.sessions, element: <MySessionsPage />, handle: dashboard },
      {
        path: paths.mentor.studentAttendance,
        element: <StudentAttendancePage />,
        handle: dashboard,
      },
      { path: paths.mentor.recordings, element: <MentorRecordingsPage />, handle: dashboard },
      { path: paths.mentor.myAttendance, element: <MyAttendancePage />, handle: dashboard },
      { path: paths.mentor.preferences, element: <MentorPreferencesPage />, handle: dashboard },
    ],
  },
]
