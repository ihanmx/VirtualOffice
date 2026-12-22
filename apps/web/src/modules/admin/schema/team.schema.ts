import { z } from 'zod'

export const TEAM_NAME_MAX = 120

/** Create or edit a team. Messages are i18n keys. */
export const teamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: 'admin.teams.errors.name' })
    .max(TEAM_NAME_MAX, { error: 'admin.teams.errors.nameLong' }),
  /** Membership ids. */
  memberIds: z.array(z.string()),
})

export type TeamForm = z.infer<typeof teamSchema>
