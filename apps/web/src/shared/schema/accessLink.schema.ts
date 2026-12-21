import { z } from 'zod'
import { isValidPhone } from '@/shared/utils/phone'

/**
 * Link types (SRS §4.3): private and guest links open a room; an invitation brings one phone
 * number into the organization with a role; a passwordless link signs one member in.
 */
export const ACCESS_LINK_TYPES = ['private', 'guest', 'invitation', 'passwordless'] as const
export const INVITE_ROLES = ['admin', 'mentor', 'student'] as const
export const PARTICIPANT_CAP = { min: 1, max: 200 } as const

export type AccessLinkType = (typeof ACCESS_LINK_TYPES)[number]

/** Create access link (UI only; the server enforces the real rules). Messages are i18n keys. */
export const accessLinkSchema = z
  .object({
    type: z.string().refine((value) => (ACCESS_LINK_TYPES as readonly string[]).includes(value), {
      error: 'accessLink.errors.type',
    }),
    room: z.string(),
    expires: z.date({ error: 'accessLink.errors.expires' }),
    participantCap: z.number().int().min(PARTICIPANT_CAP.min).max(PARTICIPANT_CAP.max),
    hostApproval: z.boolean(),
    microphone: z.boolean(),
    camera: z.boolean(),
    screenShare: z.boolean(),
    chat: z.boolean(),
    /** Invitation: who is invited. */
    name: z.string().trim(),
    phone: z.string(),
    country: z.string(),
    role: z.string(),
    /** Passwordless: the member (membership id) the link signs in. */
    member: z.string(),
  })
  .superRefine((form, ctx) => {
    const issue = (path: string, error: string) =>
      ctx.addIssue({ code: 'custom', path: [path], message: error })
    if (form.type === 'private' || form.type === 'guest') {
      if (!form.room) issue('room', 'accessLink.errors.room')
    }
    if (form.type === 'invitation') {
      if (!form.name) issue('name', 'accessLink.errors.name')
      if (!isValidPhone(form.country, form.phone)) issue('phone', 'accessLink.errors.phone')
      if (!(INVITE_ROLES as readonly string[]).includes(form.role))
        issue('role', 'accessLink.errors.role')
    }
    if (form.type === 'passwordless' && !form.member) issue('member', 'accessLink.errors.member')
  })

export type AccessLinkForm = z.input<typeof accessLinkSchema>
export type AccessLinkValues = Omit<z.output<typeof accessLinkSchema>, 'type' | 'role'> & {
  type: AccessLinkType
  role: (typeof INVITE_ROLES)[number] | ''
}
