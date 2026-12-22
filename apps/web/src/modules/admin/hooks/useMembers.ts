import { useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query'
import i18n from 'i18next'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { avatarToneFor } from '@/shared/components/atoms/Avatar/avatar.utils'
import type { PresenceState } from '@/shared/types/presence'
import {
  membersApi,
  membersKeys,
  teamsApi,
  type MembershipDto,
  type OrgRole,
  type PresenceDto,
} from '../api/members.api'
import type { Member } from '../types/admin.types'

/** Live status → the presence dot (backend place.status: available, busy, away, break). */
export function toPresence(dto: PresenceDto | undefined): PresenceState {
  if (!dto) return 'offline'
  const status = dto.place?.status
  if (status === 'busy') return 'busy'
  if (status === 'away' || status === 'break') return 'away'
  return 'online'
}

export function toMember(dto: MembershipDto, presence?: PresenceDto): Member {
  return {
    id: dto.id,
    name: dto.user.name,
    tone: avatarToneFor(dto.user.name),
    phone: dto.user.phone ?? '',
    role: dto.role,
    team: dto.teams[0]?.name ?? '',
    presence: toPresence(presence),
    membership: dto.status,
  }
}

/** Every membership of the organization (admins only). */
export function useMemberships() {
  return useQuery({ queryKey: membersKeys.list, queryFn: membersApi.list })
}

/** Who is connected right now; refreshed every 30 s. */
export function usePresence() {
  return useQuery({
    queryKey: membersKeys.presence,
    queryFn: membersApi.presence,
    refetchInterval: 30_000,
  })
}

/** Members for the Members page: memberships + live presence. */
export function useMembers() {
  const memberships = useMemberships()
  const presence = usePresence()
  const members = useMemo(() => {
    const byId = new Map((presence.data ?? []).map((p) => [p.membership.id, p]))
    return (memberships.data ?? []).map((dto) => toMember(dto, byId.get(dto.id)))
  }, [memberships.data, presence.data])
  return { members, isLoading: memberships.isLoading, error: memberships.error }
}

/** Member id → team name (attendance rows carry no team). Stable between renders. */
export function useTeamOf() {
  const memberships = useMemberships()
  return useMemo(() => {
    const teams = new Map((memberships.data ?? []).map((m) => [m.id, m.teams[0]?.name ?? '']))
    return (memberId: string) => teams.get(memberId) ?? ''
  }, [memberships.data])
}

export function useTeams() {
  return useQuery({ queryKey: membersKeys.teams, queryFn: teamsApi.list })
}

/** Team filter options: "All teams" + every team by name. */
export function useTeamFilterOptions() {
  const { t } = useTranslation()
  const teams = useTeams()
  return useMemo(
    () => [
      { value: 'all', label: t('admin.teams.all') },
      ...(teams.data ?? []).map((team) => ({ value: team.name, label: team.name })),
    ],
    [teams.data, t],
  )
}

/** A team name for display ("No team" when empty). */
export function useTeamLabel() {
  const { t } = useTranslation()
  return useCallback((team: string) => team || t('admin.teams.none'), [t])
}

export interface InviteMembersRequest {
  phones: string[]
  role: OrgRole
  /** Team id; empty = no team. */
  teamId: string
}

const MEMBER_CHANGE = ['members', 'change'] as const

export type MembershipStatus = 'active' | 'suspended' | 'deactivated'

export function useMemberActions() {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: membersKeys.all })

  const changeRole = useMutation({
    mutationKey: MEMBER_CHANGE,
    mutationFn: ({ id, role }: { id: string; role: OrgRole }) => membersApi.update(id, { role }),
    onSettled: refresh,
    meta: { pending: false, success: 'feedback.members.roleChanged' },
  })

  /** Suspend, deactivate or reactivate; the dialog shows the error. */
  const setStatus = useMutation({
    mutationKey: MEMBER_CHANGE,
    mutationFn: ({
      id,
      status,
      reason,
    }: {
      id: string
      status: MembershipStatus
      reason: string
    }) => membersApi.update(id, { status, reason: reason || undefined }),
    onSettled: refresh,
    meta: {
      pending: false,
      error: false,
      success: (_data, change) =>
        i18n.t(`feedback.members.status.${(change as { status: MembershipStatus }).status}`),
    },
  })

  const revokeSessions = useMutation({
    mutationKey: MEMBER_CHANGE,
    mutationFn: (id: string) => membersApi.revokeSessions(id),
    onSettled: refresh,
    meta: { pending: false, success: 'feedback.members.signedOut' },
  })

  /** Members with a change being saved: their rows pulse until the list is refreshed. */
  const pendingIds = useMutationState({
    filters: { mutationKey: MEMBER_CHANGE, status: 'pending' },
    select: (mutation) => {
      const variables = mutation.state.variables
      return typeof variables === 'string' ? variables : (variables as { id: string }).id
    },
  })

  /** One invitation (SMS) per phone; the backend needs a name, the phone stands in for it. */
  const invite = useMutation({
    mutationFn: async ({ phones, role, teamId }: InviteMembersRequest) => {
      const added = await Promise.all(
        phones.map((phone) => membersApi.add({ name: phone, phone, role })),
      )
      if (teamId) await teamsApi.change(teamId, { add: added.map((m) => m.id), remove: [] })
    },
    onSettled: refresh,
    meta: {
      pending: 'feedback.members.inviting',
      success: (_data, request) =>
        i18n.t('feedback.members.invited', {
          count: (request as InviteMembersRequest).phones.length,
        }),
    },
  })

  return { changeRole, setStatus, revokeSessions, invite, pendingIds }
}
