import { avatarToneFor } from '@/shared/components/atoms/Avatar/avatar.utils'
import type { MembershipDto, TeamChange, TeamDto } from '../api/members.api'
import type { TeamForm } from '../schema/team.schema'
import type { Team, TeamMember } from '../types/admin.types'

export const toTeamMember = (dto: MembershipDto): TeamMember => ({
  id: dto.id,
  name: dto.user.name,
  phone: dto.user.phone ?? '',
  tone: avatarToneFor(dto.user.name),
  role: dto.role,
  teams: dto.teams,
})

/** People who can be in a team (everyone not removed from the organization), by name. */
export const toTeamMembers = (memberships: MembershipDto[]): TeamMember[] =>
  memberships
    .filter((m) => m.status !== 'deactivated')
    .map(toTeamMember)
    .sort((a, b) => a.name.localeCompare(b.name))

/**
 * Teams with their people, by name. The member list already says who is in which team, so no
 * request per team is needed.
 */
export function toTeams(teams: TeamDto[], people: TeamMember[]): Team[] {
  const byTeam = new Map<string, TeamMember[]>()
  for (const person of people) {
    for (const { id } of person.teams) {
      const members = byTeam.get(id)
      if (members) members.push(person)
      else byTeam.set(id, [person])
    }
  }
  return teams
    .map(({ id, name }) => ({ id, name, members: byTeam.get(id) ?? [] }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/** What the form changed in the team; null when nothing did. */
export function teamChange(team: Team, form: TeamForm): TeamChange | null {
  const before = new Set(team.members.map((m) => m.id))
  const after = new Set(form.memberIds)
  const change: TeamChange = {
    name: form.name === team.name ? undefined : form.name,
    add: form.memberIds.filter((id) => !before.has(id)),
    remove: [...before].filter((id) => !after.has(id)),
  }
  return change.name || change.add.length || change.remove.length ? change : null
}

/** The team as it will be once the server has saved `change`. */
export function previewTeam(team: Team, change: TeamChange, people: TeamMember[]): Team {
  const ids = new Set([...team.members.map((m) => m.id), ...change.add])
  change.remove.forEach((id) => ids.delete(id))
  return {
    ...team,
    name: change.name ?? team.name,
    members: people.filter((person) => ids.has(person.id)),
  }
}

/** Cached memberships after a team was created or changed. */
export function withTeam(
  memberships: MembershipDto[],
  team: { id: string; name: string },
  { add, remove }: Pick<TeamChange, 'add' | 'remove'>,
): MembershipDto[] {
  const added = new Set(add)
  const removed = new Set(remove)
  return memberships.map((member) => {
    const had = member.teams.some((t) => t.id === team.id)
    if (!had && !added.has(member.id)) return member
    if (removed.has(member.id)) return withoutTeam(member, team.id)
    const entry = { id: team.id, name: team.name }
    return {
      ...member,
      teams: had
        ? member.teams.map((t) => (t.id === team.id ? entry : t))
        : [...member.teams, entry],
    }
  })
}

export const withoutTeam = (member: MembershipDto, teamId: string): MembershipDto =>
  member.teams.some((t) => t.id === teamId)
    ? { ...member, teams: member.teams.filter((t) => t.id !== teamId) }
    : member
