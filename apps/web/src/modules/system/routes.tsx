import type { RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import { HomePlaceholderPage } from './pages/HomePlaceholderPage'
import { NotFoundPage } from './pages/NotFoundPage'

export const systemRoutes: RouteObject[] = [
  { path: paths.home, element: <HomePlaceholderPage /> },
  { path: '*', element: <NotFoundPage /> },
]
