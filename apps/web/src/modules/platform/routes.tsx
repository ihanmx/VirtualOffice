import type { RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import type { DashboardRouteHandle } from '@/shared/components/templates'
import { PlatformLayout } from './components/PlatformLayout'
import { ContactMessagesPage } from './pages/ContactMessagesPage'
import { OrganizationPage } from './pages/OrganizationPage'
import { OrganizationsPage } from './pages/OrganizationsPage'
import { PlansPage } from './pages/PlansPage'
import { PlatformAuditLogPage } from './pages/PlatformAuditLogPage'
import { PlatformOverviewPage } from './pages/PlatformOverviewPage'
import { PlatformSettingsPage } from './pages/PlatformSettingsPage'
import { SupportAccessPage } from './pages/SupportAccessPage'
import { WebsiteTextPage } from './pages/WebsiteTextPage'

const handle: DashboardRouteHandle = { titleKey: 'platform.title' }
const { platform } = paths

// Guarded in app/router/router.tsx: signed in + platform admin.
export const platformRoutes: RouteObject[] = [
  {
    element: <PlatformLayout />,
    children: [
      { path: platform.overview, element: <PlatformOverviewPage />, handle },
      { path: platform.organizations, element: <OrganizationsPage />, handle },
      { path: platform.organization, element: <OrganizationPage />, handle },
      { path: platform.messages, element: <ContactMessagesPage />, handle },
      { path: platform.plans, element: <PlansPage />, handle },
      { path: platform.website, element: <WebsiteTextPage />, handle },
      { path: platform.supportAccess, element: <SupportAccessPage />, handle },
      { path: platform.auditLog, element: <PlatformAuditLogPage />, handle },
      { path: platform.settings, element: <PlatformSettingsPage />, handle },
    ],
  },
]
