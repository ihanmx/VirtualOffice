import { useTranslation } from 'react-i18next'
import type { OrgOption } from '@/shared/components/molecules'
import { useSession } from './useSession'
import { useSignOut } from './useSignOut'
import { useSwitchOrganization } from './useSwitchOrganization'

/**
 * The signed-in account as dashboard layouts need it: name, translated role, the organization
 * switcher options and the sign-out / switch actions. Used by the admin, mentor and student shells.
 */
export function useDashboardAccount() {
  const { t } = useTranslation()
  const { user, memberships, organization, role } = useSession()
  const signOut = useSignOut()
  const switchOrganization = useSwitchOrganization()

  const organizations: OrgOption[] = memberships.map(({ organization: org, role: orgRole }) => ({
    id: org.id,
    name: org.name,
    role: t(`roles.${orgRole}`),
    timezone: org.timezone,
  }))

  return {
    user: { name: user?.name ?? '', role: role ? t(`roles.${role}`) : '' },
    organizations,
    activeOrganizationId: organization?.id ?? '',
    onSwitchOrganization: switchOrganization,
    onSignOut: () => void signOut(),
  }
}
