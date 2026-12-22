import type { RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import type { DashboardRouteHandle } from '@/shared/components/templates'
import { PlatformLayout } from './components/PlatformLayout'
import { OrganizationsPage } from './pages/OrganizationsPage'

const handle: DashboardRouteHandle = { titleKey: 'platform.title' }

// Guarded in app/router/router.tsx: signed in + platform admin.
export const platformRoutes: RouteObject[] = [
  {
    element: <PlatformLayout />,
    children: [{ path: paths.platform.organizations, element: <OrganizationsPage />, handle }],
  },
]
