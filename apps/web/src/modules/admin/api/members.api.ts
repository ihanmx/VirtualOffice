import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'

/**
 * Members, teams and live presence (docs/api/backend/07-API-REFERENCE.md, "Organization, members
 * and teams"). Everything lives under `/orgs/{organization}`.
 */
const orgRole = z.enum(['admin', 'mentor', 'student'])

export const membershipDtoSchema = z.object({
  id: z.string(),
  role: orgRole,
  status: z.enum(['invited', 'active', 'suspended', 'deactivated']),
  user: z.object({
    id: z.string(),
    name: z.string(),
    phone: z.string().nullish(),
    /** Not sent by the backend yet (members sign in by phone); the report recipient picker uses it. */
    email: z.string().nullish(),
  }),
  teams: z.array(z.object({ id: z.string(), name: z.string() })).default([]),
  /** Students in a list: the active mentors of their teams. */
  mentors: z
    .array(z.object({ name: z.string() }).loose())
    .nullish()
    .catch(null),
  last_seen_at: z.string().nullish(),
  created_at: z.string().nullish(),
})

export const teamDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  members_count: z.number().optional(),
  members: z.array(z.object({ id: z.string() })).optional(),
})

export const presenceDtoSchema = z.object({
  membership: z.object({ id: z.string(), name: z.string(), role: orgRole }),
  since: z.string().nullish(),
  presence: z.string(),
  place: z
    .object({
      workspace_id: z.string().nullish(),
      room: z.object({ id: z.string(), name: z.string() }).nullish(),
      status: z.string().nullish(),
      in_conversation: z.boolean().nullish(),
    })
    .nullish(),
})

export type OrgRole = z.infer<typeof orgRole>
export type MembershipDto = z.infer<typeof membershipDtoSchema>
export type TeamDto = z.infer<typeof teamDtoSchema>
export type PresenceDto = z.infer<typeof presenceDtoSchema>

export interface AddMemberRequest {
  name: string
  phone: string
  role: OrgRole
}

export const membersKeys = {
  all: ['members'] as const,
  list: ['members', 'list'] as const,
  teams: ['members', 'teams'] as const,
  presence: ['members', 'presence'] as const,
}

const org = (path: string) => organizationContext.path(path)

export const membersApi = {
  list(): Promise<MembershipDto[]> {
    return ApiClient.getAll(org('/members'), { schema: membershipDtoSchema })
  },
  add(body: AddMemberRequest): Promise<MembershipDto> {
    return ApiClient.post(org('/members'), body, { schema: membershipDtoSchema })
  },
  update(
    id: string,
    body: { role?: OrgRole; status?: 'active' | 'suspended' | 'deactivated'; reason?: string },
  ): Promise<MembershipDto> {
    return ApiClient.put(org(`/members/${encodeURIComponent(id)}`), body, {
      schema: membershipDtoSchema,
    })
  },
  revokeSessions(id: string): Promise<void> {
    return ApiClient.post(org(`/members/${encodeURIComponent(id)}/revoke-sessions`), {})
  },
  /** Who is connected now (admins: everyone; mentors: their students). */
  presence(): Promise<PresenceDto[]> {
    return ApiClient.get(org('/presence'), { schema: z.array(presenceDtoSchema) })
  },
}

export const teamsApi = {
  list(): Promise<TeamDto[]> {
    return ApiClient.getAll(org('/teams'), { schema: teamDtoSchema })
  },
  get(id: string): Promise<TeamDto> {
    return ApiClient.get(org(`/teams/${encodeURIComponent(id)}`), { schema: teamDtoSchema })
  },
  /** Replaces the team's members. */
  setMembers(id: string, memberIds: string[]): Promise<TeamDto> {
    return ApiClient.put(
      org(`/teams/${encodeURIComponent(id)}`),
      { member_ids: memberIds },
      { schema: teamDtoSchema },
    )
  },
}
