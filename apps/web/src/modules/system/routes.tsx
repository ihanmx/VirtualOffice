import type { RouteObject } from 'react-router'
import { NotFoundPage } from './pages/NotFoundPage'

export const systemRoutes: RouteObject[] = [{ path: '*', element: <NotFoundPage /> }]
