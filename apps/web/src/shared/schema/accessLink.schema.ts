import { z } from 'zod'

/** Links made in this dialog (invitations are sent from Members; sign-in links need a member). */
export const ACCESS_LINK_TYPES = ['private', 'guest'] as const
export const PARTICIPANT_CAP = { min: 1, max: 200 } as const

/** Create access link (UI only; the server enforces the real rules). Messages are i18n keys. */
export const accessLinkSchema = z.object({
  type: z.string().refine((value) => (ACCESS_LINK_TYPES as readonly string[]).includes(value), {
    error: 'accessLink.errors.type',
  }),
  room: z.string().min(1, { error: 'accessLink.errors.room' }),
  expires: z.date({ error: 'accessLink.errors.expires' }),
  participantCap: z.number().int().min(PARTICIPANT_CAP.min).max(PARTICIPANT_CAP.max),
  hostApproval: z.boolean(),
  microphone: z.boolean(),
  camera: z.boolean(),
  screenShare: z.boolean(),
  chat: z.boolean(),
})

export type AccessLinkForm = z.input<typeof accessLinkSchema>
export type AccessLinkValues = Omit<z.output<typeof accessLinkSchema>, 'type'> & {
  type: (typeof ACCESS_LINK_TYPES)[number]
}
