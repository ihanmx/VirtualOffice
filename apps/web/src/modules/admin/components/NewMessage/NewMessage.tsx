import { useMemo } from 'react'
import { useSession } from '@/modules/auth'
import { NewMessageDialog, type NewMessageProps } from '@/modules/chat'
import { useMemberships } from '../../hooks/useMembers'
import { roleLabelKey } from '../../utils/admin.constants'

/** New message for admins: any other active member. */
export function NewMessage(props: NewMessageProps) {
  const { membership } = useSession()
  const memberships = useMemberships()
  const people = useMemo(
    () =>
      (memberships.data ?? [])
        .filter((m) => m.status === 'active' && m.id !== membership?.membershipId)
        .map((m) => ({
          id: m.id,
          name: m.user.name,
          phone: m.user.phone ?? undefined,
          roleKey: roleLabelKey(m.role),
        })),
    [memberships.data, membership?.membershipId],
  )

  return (
    <NewMessageDialog
      {...props}
      people={people}
      isPending={memberships.isPending}
      error={memberships.data ? null : memberships.error}
      onRetry={() => void memberships.refetch()}
    />
  )
}
