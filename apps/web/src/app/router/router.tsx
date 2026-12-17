import { createBrowserRouter } from 'react-router'
import { adminRoutes } from '@/modules/admin'
import { authRoutes } from '@/modules/auth'
import { mentorRoutes } from '@/modules/mentor'
import { studentRoutes } from '@/modules/student'
import { systemRoutes } from '@/modules/system'
import { websiteRoutes } from '@/modules/website'

/** Root route tree. Each module contributes its own route objects via its `routes.tsx`. */
export const router = createBrowserRouter([
  ...websiteRoutes,
  ...authRoutes,
  ...adminRoutes,
  ...mentorRoutes,
  ...studentRoutes,
  ...systemRoutes,
])
