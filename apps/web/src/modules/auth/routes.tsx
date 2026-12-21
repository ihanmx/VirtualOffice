import { Outlet, type RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import { AuthLayout } from './components/AuthLayout'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { RegisterCompanyPage } from './pages/RegisterCompanyPage'
import { SignInPage } from './pages/SignInPage'

export const authRoutes: RouteObject[] = [
  {
    element: (
      <AuthLayout>
        <Outlet />
      </AuthLayout>
    ),
    children: [
      { path: paths.auth.signIn, element: <SignInPage /> },
      { path: paths.auth.registerCompany, element: <RegisterCompanyPage /> },
      { path: paths.auth.forgotPassword, element: <ForgotPasswordPage /> },
    ],
  },
]
