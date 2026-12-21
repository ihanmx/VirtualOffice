import type { AvatarTone } from '@/shared/components/atoms'

export interface Conversation {
  id: string
  kind: 'channel' | 'direct'
  /** Channel name (without #) or person's name. */
  name: string
  tone?: AvatarTone
}

export interface ChatMessage {
  id: string
  author: string
  tone?: AvatarTone
  sentAt: Date
  body: string
  /** Sent by the signed-in user (right-aligned, blue bubble). */
  mine?: boolean
  /** Sent but not yet confirmed by the server. */
  pending?: boolean
}
