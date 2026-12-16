import { Outlet, type RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import { SiteFooter, SiteHeader } from '@/shared/components/organisms'
import { HomePage } from './pages/HomePage'

export const websiteRoutes: RouteObject[] = [
  {
    element: (
      <>
        <SiteHeader />
        <main>
          <Outlet />
        </main>
        <SiteFooter />
      </>
    ),
    children: [{ path: paths.home, element: <HomePage /> }],
  },
]
