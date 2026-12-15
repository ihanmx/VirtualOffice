import type { RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import { HomePlaceholderView } from './views/HomePlaceholderView'
import { NotFoundView } from './views/NotFoundView'

export const systemRoutes: RouteObject[] = [
  { path: paths.home, element: <HomePlaceholderView /> },
  { path: '*', element: <NotFoundView /> },
]
