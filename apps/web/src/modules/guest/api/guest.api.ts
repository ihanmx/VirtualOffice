import { z } from 'zod'
import { messageSchema } from '@/modules/chat'
import { ApiClient, organizationContext, sessionStrategy } from '@/services/api'
import {
  guestVisitSchema,
  linkInfoSchema,
  waitingGuestSchema,
  type GuestVisit,
  type LinkInfo,
  type WaitingGuest,
} from '../schema/guest.schema'

const link = (token: string, path = '') => `/links/${encodeURIComponent(token)}${path}`

export const guestKeys = {
  link: (token: string) => ['link', token] as const,
  visit: ['guest', 'visit'] as const,
  waiting: (organizationId?: string) => ['guests', 'waiting', organizationId] as const,
}

/** Links (guest, invitation, private room, passwordless sign-in) and guest visits. */
export const guestApi = {
  lookup(token: string): Promise<LinkInfo> {
    return ApiClient.get(link(token), { schema: linkInfoSchema })
  },

  /** Invitations: SMS a code to the invited phone (to set a password). */
  async sendCode(token: string): Promise<void> {
    await sessionStrategy.prepareSignIn()
    await ApiClient.post(link(token, '/code'))
  },

  /**
   * Use a link: guests send their name; invitations without a session send the SMS code and a new
   * password; private and sign-in links send nothing.
   */
  async accept(
    token: string,
    body: { display_name?: string; code?: string; password?: string } = {},
  ): Promise<void> {
    await sessionStrategy.prepareSignIn()
    await ApiClient.post(link(token, '/accept'), {
      ...body,
      ...(body.password && { password_confirmation: body.password }),
    })
  },

  visit(): Promise<GuestVisit> {
    return ApiClient.get('/guest', { schema: guestVisitSchema })
  },

  async leave(): Promise<void> {
    await ApiClient.post('/guest/leave')
  },

  /** The room chat (when the guest's link allows chat), oldest first. */
  messages(roomId: string): Promise<z.infer<typeof messageSchema>[]> {
    return ApiClient.get(`/guest/rooms/${encodeURIComponent(roomId)}/messages`, {
      schema: z.array(messageSchema),
    })
  },

  async send(roomId: string, body: string): Promise<void> {
    await ApiClient.post(`/guest/rooms/${encodeURIComponent(roomId)}/messages`, { body })
  },

  /** Hosts (admins, mentors): guests waiting to be let in, oldest first. */
  waiting(): Promise<WaitingGuest[]> {
    return ApiClient.get(organizationContext.path('/guests'), {
      schema: z.array(waitingGuestSchema),
    })
  },

  async admit(id: string): Promise<void> {
    await ApiClient.post(organizationContext.path(`/guests/${encodeURIComponent(id)}/admit`))
  },

  async deny(id: string): Promise<void> {
    await ApiClient.post(organizationContext.path(`/guests/${encodeURIComponent(id)}/deny`))
  },
}
