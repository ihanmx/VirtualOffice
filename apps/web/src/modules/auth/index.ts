/**
 * Auth module public API: sign in, the session (who / which organization / which role),
 * route guards and organization switching. Other modules import only from here.
 *
 * Sign in is connected (cookie or token mode, see services/api/sessionStrategy.ts).
 * Register company and reset password are still UI only; their API code is kept in
 * docs/recovery/auth-api-layer.md.
 */
export { authRoutes } from './routes'
export { AuthLayout } from './components/AuthLayout'
export { OtpInput } from './components/OtpInput'
export { authContent } from './utils/auth.content'
export { OTP_LENGTH } from './utils/auth.constants'
export { RedirectIfAuthenticated, RequireAuth, RequireRole } from './guards'
export { useDashboardAccount } from './hooks/useDashboardAccount'
export {
  organizationKeys,
  useOrganizationDetails,
  type OrganizationDetails,
} from './hooks/useOrganizationDetails'
export { useOrganizationPreferences } from './hooks/useOrganizationPreferences'
export { OrganizationPreferences } from './components/OrganizationPreferences'
export { useSession } from './hooks/useSession'
export { useSignOut } from './hooks/useSignOut'
export { useSwitchOrganization } from './hooks/useSwitchOrganization'
export { ROLES } from './schema/session.schema'
export { DASHBOARD_ROLES, homeForRole, homePath } from './utils/roles'
export type { Membership, Organization, Role, SessionUser } from './types/auth.types'
