import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { homeForRole, useSession, type SessionUser } from '@/modules/auth'
import { organizationContext } from '@/services/api'
import { guestApi, guestKeys } from '../api/guest.api'

/** Your office page by role (private links open the office). */
const officeForRole = (role: string) =>
  role === 'org_admin' || role === 'super_admin'
    ? paths.admin.office
    : role === 'mentor'
      ? paths.mentor.office
      : paths.student.office

/**
 * Opening a link (`/l/:token`): look it up, then use it. Guests go to their waiting room;
 * members (invitation, private room, passwordless sign-in) to their dashboard in that organization.
 */
export function useLink(token: string) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const session = useSession()
  const info = useQuery({
    queryKey: guestKeys.link(token),
    queryFn: () => guestApi.lookup(token),
    retry: false,
  })

  /** After joining or signing in: the session again, then that organization's dashboard. */
  const openOrganization = async (office: boolean) => {
    const organizationId = info.data?.organization.id
    await queryClient.invalidateQueries({ queryKey: ['auth'] })
    const user = queryClient.getQueryData<SessionUser | null>(['auth', 'me'])
    const membership = user?.memberships.find((m) => m.organization.id === organizationId)
    if (!membership) return void navigate(paths.auth.signIn)
    organizationContext.set(membership.organization.id)
    void navigate(office ? officeForRole(membership.role) : homeForRole(membership.role), {
      replace: true,
    })
  }

  const accept = useMutation({
    mutationFn: (body: Parameters<typeof guestApi.accept>[1]) => guestApi.accept(token, body),
    onSuccess: () => {
      const type = info.data?.type
      if (type === 'guest') void navigate(paths.guest, { replace: true })
      else void openOrganization(type === 'private')
    },
    // The button spins, the page shows any error, and the next page is the success.
    meta: { pending: false, success: false, error: false },
  })
  const sendCode = useMutation({
    mutationFn: () => guestApi.sendCode(token),
    meta: { pending: false, success: 'feedback.auth.codeSent', error: false },
  })

  return { info, signedIn: session.status === 'authenticated', accept, sendCode }
}
