import { z } from 'zod'
import { ApiClient, type Paginated } from '@/services/api'

export const MESSAGE_STATUSES = ['open', 'handled'] as const
export type MessageStatus = (typeof MESSAGE_STATUSES)[number]

/** A message sent with the website's contact form. */
const contactMessageSchema = z
  .object({
    id: z.string(),
    name: z.string().nullish(),
    organization: z.string().nullish(),
    email: z.string().nullish(),
    phone: z.string().nullish(),
    team_size: z.string().nullish(),
    message: z.string().nullish(),
    handled_at: z.string().nullish(),
    created_at: z.string().nullish(),
  })
  .loose()
export type ContactMessage = z.infer<typeof contactMessageSchema>

export const messagesApi = {
  /** Newest first; `meta.open` counts the ones still waiting. */
  page(status: MessageStatus, page: number): Promise<Paginated<ContactMessage>> {
    return ApiClient.getPaginated('/platform/contact-messages', {
      params: { status, page },
      schema: contactMessageSchema,
    })
  },
  async setHandled(id: string, handled: boolean): Promise<void> {
    await ApiClient.patch(`/platform/contact-messages/${encodeURIComponent(id)}`, { handled })
  },
}
