import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { endOfDay, format } from 'date-fns'
import { useMemo } from 'react'
import { useToday } from '@/shared/hooks/useToday'
import type { AccessLinkValues } from '@/shared/schema/accessLink.schema'
import { accessLinksApi, accessLinksKeys, type AccessLinkDto } from '../api/accessLinks.api'
import type { AccessLink } from '../types/admin.types'
import { useOffice } from './useOffice'

const toAccessLink = (dto: AccessLinkDto): AccessLink => ({
  id: dto.id,
  // The link itself is shown only once, when it is created; the list has its label.
  url: dto.label || dto.phone || '—',
  type: dto.type === 'invite' ? 'invitation' : dto.type,
  destination: dto.room?.name ?? '—',
  expiresAt: dto.expires_at?.slice(0, 10),
  uses: dto.uses_count,
  cap: dto.max_uses ?? undefined,
  status: dto.status,
})

/** The organization's access links, creating one (from the dialog's values) and revoking. */
export function useAccessLinks() {
  const queryClient = useQueryClient()
  const month = format(useToday(), 'yyyy-MM')
  const query = useQuery({ queryKey: accessLinksKeys.list(), queryFn: accessLinksApi.list })
  // Links take people to a room of the (first) office; the dialog works with room names.
  const rooms = useOffice(undefined).office.data?.rooms
  const onSuccess = () => void queryClient.invalidateQueries({ queryKey: accessLinksKeys.all })

  const create = useMutation({
    mutationFn: (values: AccessLinkValues) => {
      const guest = values.type === 'guest'
      return accessLinksApi.create({
        type: values.type,
        room_id: rooms?.find((room) => room.name === values.room)?.id ?? null,
        expires_at: endOfDay(values.expires).toISOString(),
        ...(guest && {
          max_uses: values.participantCap,
          requires_approval: values.hostApproval,
          permissions: {
            microphone: values.microphone,
            camera: values.camera,
            screen_share: values.screenShare,
            chat: values.chat,
          },
        }),
      })
    },
    onSuccess,
  })
  const revoke = useMutation({ mutationFn: accessLinksApi.revoke, onSuccess })

  const stats = useMemo(() => {
    const rows = query.data ?? []
    return {
      active: rows.filter((row) => row.status === 'active').length,
      // People who came in through guest links created this month.
      guestsThisMonth: rows
        .filter((row) => row.type === 'guest' && row.created_at?.startsWith(month))
        .reduce((sum, row) => sum + row.uses_count, 0),
      revoked: rows.filter((row) => row.status === 'revoked').length,
    }
  }, [query.data, month])

  return {
    links: useMemo(() => (query.data ?? []).map(toAccessLink), [query.data]),
    query,
    stats,
    rooms: useMemo(() => (rooms ?? []).map((room) => room.name), [rooms]),
    create,
    revoke,
  }
}
