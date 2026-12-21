import { useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query'
import { endOfDay, format } from 'date-fns'
import { useMemo } from 'react'
import { useToday } from '@/shared/hooks/useToday'
import type { AccessLinkValues } from '@/shared/schema/accessLink.schema'
import { toE164 } from '@/shared/utils/phone'
import { accessLinksApi, accessLinksKeys, type AccessLinkDto } from '../api/accessLinks.api'
import type { AccessLink } from '../types/admin.types'
import { useOffice } from './useOffice'

/** How long a passwordless sign-in link lives (SRS §4.3: short-lived). */
const PASSWORDLESS_MINUTES = 15

const CREATE_KEY = ['access-links', 'create'] as const
const REVOKE_KEY = ['access-links', 'revoke'] as const
const REPLACE_KEY = ['access-links', 'replace'] as const

/**
 * Addresses of links created in this tab. The server keeps only a hash of each token (SRS §12), so
 * it answers the address once; it is kept here for this browser session only, never sent anywhere.
 */
const ADDRESSES_KEY = 'vo.accessLinks.created'
const savedAddresses = (): Record<string, string> => {
  try {
    return JSON.parse(sessionStorage.getItem(ADDRESSES_KEY) ?? '{}') as Record<string, string>
  } catch {
    return {}
  }
}
const saveAddress = (id: string, url: string) => {
  try {
    sessionStorage.setItem(ADDRESSES_KEY, JSON.stringify({ ...savedAddresses(), [id]: url }))
  } catch {
    // Storage unavailable (private mode): the address was still copied and shown once.
  }
}

const toAccessLink = (dto: AccessLinkDto, addresses: Record<string, string>): AccessLink => ({
  id: dto.id,
  // The list has the label; the address only for links created in this browser session.
  url: dto.label || dto.phone || dto.user?.name || '—',
  address: dto.status === 'active' ? addresses[dto.id] : undefined,
  // Room links can be replaced by a new one with the same settings; one-time links cannot.
  replaceable: dto.status === 'active' && (dto.type === 'private' || dto.type === 'guest'),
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

  const create = useMutation({
    mutationKey: CREATE_KEY,
    mutationFn: (values: AccessLinkValues) => {
      if (values.type === 'invitation') {
        return accessLinksApi.create({
          type: 'invite',
          name: values.name,
          phone: toE164(values.country, values.phone) ?? values.phone,
          role: values.role || 'student',
        })
      }
      if (values.type === 'passwordless') {
        return accessLinksApi.create({
          type: 'passwordless',
          membership_id: values.member,
          expires_in_minutes: PASSWORDLESS_MINUTES,
        })
      }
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
    onSuccess: ({ data, meta }) => {
      if (meta.url) saveAddress(data.id, meta.url)
    },
    // Returned, so the "Creating…" row stays until the refreshed list shows the new link.
    onSettled: () => queryClient.invalidateQueries({ queryKey: accessLinksKeys.all }),
    // The page shows the "Creating…" row, the new address and any error.
    meta: { pending: false, success: false, error: false },
  })
  const revoke = useMutation({
    mutationKey: REVOKE_KEY,
    mutationFn: accessLinksApi.revoke,
    // Returned, so the row stays "Revoking…" until the refreshed list shows it revoked.
    onSettled: () => queryClient.invalidateQueries({ queryKey: accessLinksKeys.all }),
    meta: { pending: false, success: 'feedback.links.revoked', error: false },
  })
  /**
   * "Get new link" for a private or guest link whose address is hidden: a new link with the same
   * settings, then the old one is revoked. Answers the new link's address (copied by the page).
   */
  const replace = useMutation({
    mutationKey: REPLACE_KEY,
    mutationFn: async (id: string) => {
      const old = query.data?.find((link) => link.id === id)
      if (!old || (old.type !== 'private' && old.type !== 'guest')) {
        throw new Error('This link cannot be replaced.')
      }
      const created = await accessLinksApi.create({
        type: old.type,
        room_id: old.room?.id ?? null,
        expires_at: old.expires_at ?? null,
        ...(old.type === 'guest' && {
          max_uses: old.max_uses ?? null,
          requires_approval: old.requires_approval ?? false,
          ...(old.permissions && { permissions: old.permissions }),
        }),
      })
      if (created.meta.url) saveAddress(created.data.id, created.meta.url)
      await accessLinksApi.revoke(id)
      return created
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: accessLinksKeys.all }),
    meta: { pending: false, success: false, error: false },
  })

  /** Ids of links being revoked or replaced. */
  const revoking = useMutationState({
    filters: { mutationKey: REVOKE_KEY, status: 'pending' },
    select: (mutation) => mutation.state.variables as string,
  })
  const replacing = useMutationState({
    filters: { mutationKey: REPLACE_KEY, status: 'pending' },
    select: (mutation) => mutation.state.variables as string,
  })

  /** Links being created, shown at the top of the table until the server answers. */
  const creating = useMutationState({
    filters: { mutationKey: CREATE_KEY, status: 'pending' },
    select: (mutation) => mutation.state.variables as AccessLinkValues,
  })
  const pendingRows = useMemo<AccessLink[]>(
    () =>
      creating.map((values, i) => ({
        id: `pending-${i}`,
        url: values.name || '—',
        type: values.type,
        destination: values.type === 'private' || values.type === 'guest' ? values.room : '—',
        expiresAt:
          values.type === 'private' || values.type === 'guest'
            ? format(values.expires, 'yyyy-MM-dd')
            : undefined,
        uses: 0,
        cap: values.type === 'guest' ? values.participantCap : undefined,
        status: 'active',
        pending: true,
      })),
    [creating],
  )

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
    links: useMemo(() => {
      const addresses = savedAddresses()
      const saved = (query.data ?? []).map((dto) => {
        const link = toAccessLink(dto, addresses)
        if (replacing.includes(link.id)) return { ...link, replacing: true }
        return revoking.includes(link.id) ? { ...link, revoking: true } : link
      })
      return [...pendingRows, ...saved]
    }, [pendingRows, query.data, revoking, replacing]),
    query,
    stats,
    rooms: useMemo(() => (rooms ?? []).map((room) => room.name), [rooms]),
    create,
    revoke,
    replace,
  }
}
