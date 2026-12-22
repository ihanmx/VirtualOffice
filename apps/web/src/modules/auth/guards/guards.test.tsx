import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { paths } from '@/app/router/paths'
import { organizationContext } from '@/services/api'
import { RequirePlatformAdmin } from '@/modules/platform'
import { authKeys } from '../api/auth.api'
import type { SessionUser } from '../types/auth.types'
import { DASHBOARD_ROLES } from '../utils/roles'
import { RedirectIfAuthenticated } from './RedirectIfAuthenticated'
import { RequireAuth } from './RequireAuth'
import { RequireRole } from './RequireRole'

const mentorAndAdmin: SessionUser = {
  id: 'u1',
  name: 'Omar Haddad',
  isPlatformAdmin: false,
  twoFactorEnabled: false,
  twoFactorRequired: false,
  memberships: [
    {
      organization: { id: 'org-hq', name: 'Mentorship HQ', timezone: 'Asia/Riyadh' },
      role: 'mentor',
    },
    {
      organization: { id: 'org-masar', name: 'Masar Bootcamp', timezone: 'Africa/Cairo' },
      role: 'org_admin',
    },
  ],
}

/** Runs the platform and belongs to no organization. */
const platformAdmin: SessionUser = {
  ...mentorAndAdmin,
  id: 'u2',
  isPlatformAdmin: true,
  memberships: [],
}

/** Renders the app's guard tree at `path` with a known session (no network). */
function renderAt(path: string, session: SessionUser | null) {
  const queryClient = new QueryClient()
  queryClient.setQueryData(authKeys.me, session)
  const router = createMemoryRouter(
    [
      {
        element: <RedirectIfAuthenticated />,
        children: [{ path: paths.auth.signIn, element: <p>sign in page</p> }],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <RequireRole allow={DASHBOARD_ROLES.admin} />,
            children: [{ path: paths.admin.overview, element: <p>admin page</p> }],
          },
          {
            element: <RequireRole allow={DASHBOARD_ROLES.mentor} />,
            children: [{ path: paths.mentor.home, element: <p>mentor page</p> }],
          },
          {
            element: <RequirePlatformAdmin />,
            children: [{ path: paths.platform.organizations, element: <p>platform page</p> }],
          },
        ],
      },
    ],
    { initialEntries: [path] },
  )
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

describe('route guards', () => {
  afterEach(() => organizationContext.set(null))

  it('sends a visitor without a session to sign in', async () => {
    renderAt(paths.admin.overview, null)
    expect(await screen.findByText('sign in page')).toBeInTheDocument()
  })

  it('opens the dashboard of the role in the active organization', async () => {
    organizationContext.set('org-masar')
    renderAt(paths.admin.overview, mentorAndAdmin)
    expect(await screen.findByText('admin page')).toBeInTheDocument()
  })

  it('sends a role to its own dashboard', async () => {
    organizationContext.set('org-hq')
    renderAt(paths.admin.overview, mentorAndAdmin)
    expect(await screen.findByText('mentor page')).toBeInTheDocument()
  })

  it.each([paths.auth.signIn, paths.platform.organizations, paths.admin.overview])(
    'opens the platform pages for a platform admin at %s',
    async (path) => {
      renderAt(path, platformAdmin)
      expect(await screen.findByText('platform page')).toBeInTheDocument()
    },
  )

  it('keeps everyone else out of the platform pages', async () => {
    organizationContext.set('org-masar')
    renderAt(paths.platform.organizations, mentorAndAdmin)
    expect(await screen.findByText('admin page')).toBeInTheDocument()
  })

  it('takes a signed-in user away from the sign-in page', async () => {
    organizationContext.set('org-hq')
    renderAt(paths.auth.signIn, mentorAndAdmin)
    expect(await screen.findByText('mentor page')).toBeInTheDocument()
  })
})
