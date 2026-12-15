import { Outlet, type RouteObject } from 'react-router'
import { paths } from '@/app/router/paths'
import { AuthLayout } from './components/AuthLayout'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { RegisterCompanyPage } from './pages/RegisterCompanyPage'
import { SignInPage } from './pages/SignInPage'
import { authContent } from './utils/auth.content'

export const authRoutes: RouteObject[] = [
  {
    element: (
      <AuthLayout quote={authContent.testimonial.quote} author={authContent.testimonial.author}>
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
