import type { RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import { ComingSoon } from '@/shared/components/molecules'
import type { DashboardRouteHandle } from '@/shared/components/templates'
import { MentorLayout } from './components/MentorLayout'

const page = (titleKey: string): DashboardRouteHandle => ({ titleKey })

/** Mentor pages not built yet: route exists, shows the placeholder. */
const PLANNED: [string, string][] = [
  [paths.mentor.home, 'mentor.myDay'],
  [paths.mentor.office, 'dashboard.title'],
  [paths.mentor.messages, 'dashboard.title'],
  [paths.mentor.sessions, 'dashboard.title'],
  [paths.mentor.studentAttendance, 'dashboard.title'],
  [paths.mentor.recordings, 'dashboard.title'],
  [paths.mentor.myAttendance, 'dashboard.title'],
  [paths.mentor.preferences, 'dashboard.title'],
]

// TODO(auth): wrap in a role guard (Mentor) when the API is connected.
export const mentorRoutes: RouteObject[] = [
  {
    element: <MentorLayout />,
    children: PLANNED.map(([path, titleKey]) => ({
      path,
      element: <ComingSoon />,
      handle: page(titleKey),
    })),
  },
]
