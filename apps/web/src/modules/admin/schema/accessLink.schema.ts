import { z } from 'zod'

export const ACCESS_LINK_TYPES = ['private', 'guest', 'invitation', 'passwordless'] as const
export const PARTICIPANT_CAP = { min: 1, max: 200 } as const

/** Create access link (UI only; the server enforces the real rules). Messages are i18n keys. */
export const accessLinkSchema = z.object({
  type: z.string().refine((value) => (ACCESS_LINK_TYPES as readonly string[]).includes(value), {
    error: 'admin.office.link.errors.type',
  }),
  room: z.string().min(1, { error: 'admin.office.link.errors.room' }),
  expires: z.date({ error: 'admin.office.link.errors.expires' }),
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
