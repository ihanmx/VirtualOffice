import { useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import { organizationContext } from '@/services/api'
import { authKeys } from '../api/auth.api'
import { homeForRole } from '../utils/roles'
import { useSession } from './useSession'

/**
 * Switch the active organization: later requests carry its id, cached data of the previous
 * organization is dropped (SRS §11 tenant isolation), and the user lands on the dashboard of
 * their role there (they may be an admin in one organization and a student in another).
 */
export function useSwitchOrganization() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { memberships } = useSession()

  return useCallback(
    (organizationId: string) => {
      const membership = memberships.find((m) => m.organization.id === organizationId)
      if (!membership || organizationId === organizationContext.get()) return
      organizationContext.set(organizationId)
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== authKeys.all[0] })
      void navigate(homeForRole(membership.role))
    },
    [memberships, navigate, queryClient],
  )
}
