import { createBrowserRouter } from 'react-router'
import { authRoutes } from '@/modules/auth'
import { systemRoutes } from '@/modules/system'
import { websiteRoutes } from '@/modules/website'

/** Root route tree. Each module contributes its own route objects via its `routes.tsx`. */
export const router = createBrowserRouter([...websiteRoutes, ...authRoutes, ...systemRoutes])
