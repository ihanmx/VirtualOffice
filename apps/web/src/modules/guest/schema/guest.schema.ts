import { z } from 'zod'

const room = z.object({ id: z.string(), name: z.string() }).loose()

/** `GET /links/{token}`: what a link is before using it. */
export const linkInfoSchema = z
  .object({
    /** `guest` | `invite` | `private` | `passwordless` */
    type: z.string(),
    label: z.string().nullish(),
    role: z.string().nullish(),
    organization: z.object({ id: z.string(), name: z.string() }).loose(),
    room: room.extend({ workspace_id: z.string().nullish() }).nullish(),
    requires_approval: z.boolean().nullish(),
    expires_at: z.string().nullish(),
  })
  .loose()
export type LinkInfo = z.infer<typeof linkInfoSchema>

/** `GET /guest`: the guest's own visit. */
export const guestVisitSchema = z
  .object({
    id: z.string(),
    display_name: z.string(),
    /** `waiting` | `admitted` | `denied` | … */
    status: z.string(),
    organization: z.object({ id: z.string(), name: z.string() }).loose(),
    room: room.extend({ workspace_id: z.string() }),
    permissions: z
      .object({
        microphone: z.boolean().default(false),
        camera: z.boolean().default(false),
        screen_share: z.boolean().default(false),
        chat: z.boolean().default(false),
      })
      .loose(),
    expires_at: z.string().nullish(),
  })
  .loose()
export type GuestVisit = z.infer<typeof guestVisitSchema>

/** `GET /orgs/{org}/guests`: a guest waiting to be let in. */
export const waitingGuestSchema = z
  .object({
    id: z.string(),
    display_name: z.string(),
    status: z.string(),
    link: z.object({ label: z.string().nullish() }).loose().nullish(),
    room: room.nullish(),
    created_at: z.string().nullish(),
  })
  .loose()
export type WaitingGuest = z.infer<typeof waitingGuestSchema>
