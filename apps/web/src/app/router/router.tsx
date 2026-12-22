import { createBrowserRouter } from 'react-router'
import { adminRoutes } from '@/modules/admin'
import {
  authRoutes,
  DASHBOARD_ROLES,
  RedirectIfAuthenticated,
  RequireAuth,
  RequireRole,
} from '@/modules/auth'
import { guestRoutes } from '@/modules/guest'
import { mentorRoutes } from '@/modules/mentor'
import { platformRoutes, RequirePlatformAdmin } from '@/modules/platform'
import { studentRoutes } from '@/modules/student'
import { systemRoutes } from '@/modules/system'
import { websiteRoutes } from '@/modules/website'

/**
 * Root route tree. Each module contributes its own route objects via its `routes.tsx`.
 * Dashboards need a session and the matching role in the active organization; the guards are UX
 * only — the API checks permissions on every request (SRS §3).
 */
export const router = createBrowserRouter([
  ...websiteRoutes,
  // Links work signed in or not (invitations, private rooms, guests).
  ...guestRoutes,
  { element: <RedirectIfAuthenticated />, children: authRoutes },
  {
    element: <RequireAuth />,
    children: [
      { element: <RequireRole allow={DASHBOARD_ROLES.admin} />, children: adminRoutes },
      { element: <RequireRole allow={DASHBOARD_ROLES.mentor} />, children: mentorRoutes },
      { element: <RequireRole allow={DASHBOARD_ROLES.student} />, children: studentRoutes },
      { element: <RequirePlatformAdmin />, children: platformRoutes },
    ],
  },
  ...systemRoutes,
])
