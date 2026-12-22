import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'

/** Conversations and messages (docs/api/backend/07-API-REFERENCE.md, "Messages and notifications"). */
const sender = z.object({ id: z.string(), name: z.string(), role: z.string().nullish() }).loose()

export const conversationSchema = z.object({
  id: z.string(),
  kind: z.enum(['general', 'mentors', 'team', 'room', 'direct']),
  name: z.string(),
  other: sender.nullish(),
  unread_count: z.number().default(0),
  last_message_at: z.string().nullish(),
})

export const messageSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  body: z.string(),
  sender: sender.nullish(),
  created_at: z.string(),
})

export type ConversationDto = z.infer<typeof conversationSchema>
export type MessageDto = z.infer<typeof messageSchema>

export const chatKeys = {
  conversations: ['chat', 'conversations'] as const,
  messages: (id: string) => ['chat', 'messages', id] as const,
}

const org = (path: string) => organizationContext.path(path)

export const chatApi = {
  conversations(): Promise<ConversationDto[]> {
    return ApiClient.getAll(org('/conversations'), { schema: conversationSchema })
  },
  /** The latest page of messages, oldest first. */
  messages(conversationId: string): Promise<MessageDto[]> {
    return ApiClient.get(org(`/conversations/${encodeURIComponent(conversationId)}/messages`), {
      schema: z.array(messageSchema),
    })
  },
  send(conversationId: string, body: string): Promise<MessageDto> {
    return ApiClient.post(
      org(`/conversations/${encodeURIComponent(conversationId)}/messages`),
      { body },
      { schema: messageSchema },
    )
  },
  /** The chat of an office room you may enter. */
  roomConversation(workspaceId: string, roomId: string): Promise<ConversationDto> {
    return ApiClient.get(
      org(
        `/workspaces/${encodeURIComponent(workspaceId)}/rooms/${encodeURIComponent(roomId)}/conversation`,
      ),
      { schema: conversationSchema },
    )
  },
  /** Open (or create) the direct conversation with another member. */
  direct(membershipId: string): Promise<{ id: string }> {
    return ApiClient.post(
      org('/conversations'),
      { membership_id: membershipId },
      // The documentation leaves the answer's fields out; only the id is needed.
      { schema: z.object({ id: z.string() }).loose() },
    )
  },
}
