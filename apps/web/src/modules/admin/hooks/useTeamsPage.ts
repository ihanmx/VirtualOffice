import { useMutation, useMutationState, useQueryClient } from '@tanstack/react-query'
import i18n from 'i18next'
import { useMemo } from 'react'
import {
  membersKeys,
  teamsApi,
  type MembershipDto,
  type TeamChange,
  type TeamDto,
} from '../api/members.api'
import { schedulesKeys } from '../api/schedules.api'
import type { TeamForm } from '../schema/team.schema'
import { previewTeam, toTeamMembers, toTeams, withoutTeam, withTeam } from '../utils/teams'
import { useMemberships, useTeams } from './useMembers'

const CREATE_TEAM = ['teams', 'create'] as const
const UPDATE_TEAM = ['teams', 'update'] as const
const REMOVE_TEAM = ['teams', 'remove'] as const

type UpdateTeam = { id: string; change: TeamChange }

/**
 * Teams with their people, and team changes (Teams page). Teams being created / saved / deleted
 * are returned as they will be, marked `pending`, until the server answers.
 *
 * A saved change is written into the cached lists instead of downloading every member again; the
 * lists are only marked out of date, so the next page that opens them refreshes.
 */
export function useTeamsPage() {
  const queryClient = useQueryClient()
  const teamsQuery = useTeams()
  const memberships = useMemberships()

  const patchTeams = (update: (teams: TeamDto[]) => TeamDto[]) =>
    queryClient.setQueryData<TeamDto[]>(membersKeys.teams, (old) => old && update(old))
  const patchMembers = (update: (members: MembershipDto[]) => MembershipDto[]) =>
    queryClient.setQueryData<MembershipDto[]>(membersKeys.list, (old) => old && update(old))
  const markOutOfDate = () => {
    for (const queryKey of [membersKeys.teams, membersKeys.list, schedulesKeys.all])
      void queryClient.invalidateQueries({ queryKey, refetchType: 'none' })
  }
  // Someone else may have changed or deleted the team: show what the server has.
  const onError = () => {
    void queryClient.invalidateQueries({ queryKey: membersKeys.teams })
    void queryClient.invalidateQueries({ queryKey: membersKeys.list })
  }

  const create = useMutation({
    mutationKey: CREATE_TEAM,
    mutationFn: teamsApi.create,
    onSuccess: (team, { memberIds }) => {
      patchTeams((teams) => [...teams.filter((item) => item.id !== team.id), team])
      patchMembers((members) => withTeam(members, team, { add: memberIds, remove: [] }))
      markOutOfDate()
    },
    onError,
    // The see-through card shows the progress.
    meta: {
      pending: false,
      success: (_data, form) => i18n.t('feedback.teams.created', { name: (form as TeamForm).name }),
    },
  })

  const update = useMutation({
    mutationKey: UPDATE_TEAM,
    mutationFn: ({ id, change }: UpdateTeam) => teamsApi.change(id, change),
    onSuccess: (team, { change }) => {
      patchTeams((teams) => teams.map((item) => (item.id === team.id ? team : item)))
      patchMembers((members) => withTeam(members, team, change))
      markOutOfDate()
    },
    onError,
    meta: { pending: false, success: 'feedback.teams.updated' },
  })

  const remove = useMutation({
    mutationKey: REMOVE_TEAM,
    mutationFn: teamsApi.remove,
    onSuccess: (_data, id) => {
      patchTeams((teams) => teams.filter((team) => team.id !== id))
      patchMembers((members) => members.map((member) => withoutTeam(member, id)))
      markOutOfDate()
    },
    onError,
    meta: { pending: false, success: 'feedback.teams.deleted' },
  })

  const creating = useMutationState({
    filters: { mutationKey: CREATE_TEAM, status: 'pending' },
    select: (mutation) => mutation.state.variables as TeamForm,
  })
  const saving = useMutationState({
    filters: { mutationKey: UPDATE_TEAM, status: 'pending' },
    select: (mutation) => mutation.state.variables as UpdateTeam,
  })
  const deleting = useMutationState({
    filters: { mutationKey: REMOVE_TEAM, status: 'pending' },
    select: (mutation) => mutation.state.variables as string,
  })

  const people = useMemo(() => toTeamMembers(memberships.data ?? []), [memberships.data])
  const teams = useMemo(() => toTeams(teamsQuery.data ?? [], people), [teamsQuery.data, people])

  const cards = useMemo(
    () => [
      ...teams.map((team) => {
        if (deleting.includes(team.id)) return { team, pending: 'deleting' as const }
        const change = saving.find((item) => item.id === team.id)?.change
        return change
          ? { team: previewTeam(team, change, people), pending: 'saving' as const }
          : { team, pending: undefined }
      }),
      ...creating.map((form, index) => ({
        team: {
          id: `creating-${index}`,
          name: form.name,
          members: people.filter((person) => form.memberIds.includes(person.id)),
        },
        pending: 'creating' as const,
      })),
    ],
    [teams, people, creating, saving, deleting],
  )

  return {
    teams,
    people,
    /** What to draw: saved teams, then the ones being created. */
    cards,
    isPending: teamsQuery.isPending || memberships.isPending,
    // A failed background refresh keeps the teams on screen.
    error:
      (teamsQuery.data ? null : teamsQuery.error) ?? (memberships.data ? null : memberships.error),
    refetch: () => {
      if (!teamsQuery.data) void teamsQuery.refetch()
      if (!memberships.data) void memberships.refetch()
    },
    create,
    update,
    remove,
  }
}
