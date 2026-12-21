import { Outlet, type RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import { AuthLayout, authContent } from '@/modules/auth'
import { GuestOfficePage } from './pages/GuestOfficePage'
import { LinkPage } from './pages/LinkPage'

/** Public routes: access links (`/l/:token`) and a guest's visit (`/guest`). */
export const guestRoutes: RouteObject[] = [
  {
    element: (
      <AuthLayout quote={authContent.testimonial.quote} author={authContent.testimonial.author}>
        <Outlet />
      </AuthLayout>
    ),
    children: [{ path: paths.link, element: <LinkPage /> }],
  },
  { path: paths.guest, element: <GuestOfficePage /> },
]
