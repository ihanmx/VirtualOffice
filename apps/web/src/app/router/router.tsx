import { createBrowserRouter } from 'react-router'
import { systemRoutes } from '@/modules/system'

/** Root route tree. Each module contributes its own route objects via its `routes.tsx`. */
export const router = createBrowserRouter([...systemRoutes])
