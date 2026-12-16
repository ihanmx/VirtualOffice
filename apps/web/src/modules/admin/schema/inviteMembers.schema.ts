import { z } from 'zod'
import { isValidInternationalPhone } from '@/shared/utils/phone'
import { ROLES, TEAMS } from '../utils/admin.constants'

/** Textarea value → non-empty trimmed lines. */
export const splitLines = (value: string) =>
  value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

const oneOf = (values: readonly string[], error: string) =>
  z.string().refine((value) => values.includes(value), { error })

/** Invite members by SMS (UI only). Messages are i18n keys. */
export const inviteMembersSchema = z.object({
  phones: z
    .string()
    .refine((value) => splitLines(value).length > 0, {
      error: 'admin.members.inviteDialog.errors.phonesRequired',
    })
    .refine((value) => splitLines(value).every(isValidInternationalPhone), {
      error: 'admin.members.inviteDialog.errors.phonesInvalid',
    }),
  team: oneOf(TEAMS, 'admin.members.inviteDialog.errors.team'),
  role: oneOf(ROLES, 'admin.members.inviteDialog.errors.role'),
})

export type InviteMembersForm = z.infer<typeof inviteMembersSchema>
