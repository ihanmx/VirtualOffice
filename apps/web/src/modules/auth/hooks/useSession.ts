import { useQuery } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { organizationContext } from '@/services/api'
import { authApi, authKeys } from '../api/auth.api'
import type { SessionStatus } from '../types/auth.types'
import { pickMembership } from '../utils/roles'

/**
 * Who is signed in, and in which organization. Every module reads the session through this hook
 * (exported from `@/modules/auth`); it never knows whether cookies or tokens are used.
 */
export function useSession() {
  const query = useQuery({
    queryKey: authKeys.me,
    queryFn: authApi.me,
    staleTime: Infinity,
  })
  const activeId = useSyncExternalStore(organizationContext.subscribe, organizationContext.get)

  const user = query.data ?? null
  const memberships = user?.memberships ?? []
  const membership = pickMembership(memberships, activeId)

  const status: SessionStatus = query.isPending
    ? 'loading'
    : query.isError
      ? 'error'
      : user
        ? 'authenticated'
        : 'guest'

  return {
    status,
    user,
    /** For greetings ("Hi Nour"). */
    firstName: user?.name.split(' ')[0] ?? '',
    memberships,
    /** The active organization + the user's role in it. */
    membership,
    organization: membership?.organization ?? null,
    role: membership?.role ?? null,
    error: query.error,
    retry: query.refetch,
  }
}
