import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useSession } from '@/modules/auth'
import { avatarToneFor } from '@/shared/components/atoms/Avatar/avatar.utils'
import type { ChatMessage, Conversation } from '@/shared/types/chat'
import { chatApi, chatKeys } from '../api/chat.api'

/** No realtime chat channel in the backend: the open conversation is refreshed this often. */
const REFRESH_MS = 5_000

/** The organization chat for the signed-in member: conversations, the open one's messages, send. */
export function useChat() {
  const { organization, membership } = useSession()
  const queryClient = useQueryClient()
  const conversationsQuery = useQuery({
    queryKey: chatKeys.conversations,
    queryFn: chatApi.conversations,
    enabled: !!organization,
    refetchInterval: 30_000,
  })
  const conversations = useMemo<Conversation[]>(
    () =>
      (conversationsQuery.data ?? []).map((c) => ({
        id: c.id,
        kind: c.kind === 'direct' ? 'direct' : 'channel',
        name: c.name,
        tone: c.kind === 'direct' ? avatarToneFor(c.name) : undefined,
      })),
    [conversationsQuery.data],
  )
  const [picked, setActiveId] = useState<string>()
  const activeId = picked ?? conversations[0]?.id ?? ''

  const messagesQuery = useQuery({
    queryKey: chatKeys.messages(activeId),
    queryFn: () => chatApi.messages(activeId),
    enabled: !!activeId,
    refetchInterval: REFRESH_MS,
  })
  const messages = useMemo<ChatMessage[]>(
    () =>
      (messagesQuery.data ?? []).map((m) => ({
        id: m.id,
        author: m.sender?.name ?? '',
        tone: m.sender ? avatarToneFor(m.sender.name) : undefined,
        sentAt: new Date(m.created_at),
        body: m.body,
        mine: !!m.sender && m.sender.id === membership?.membershipId,
      })),
    [messagesQuery.data, membership?.membershipId],
  )

  const sendMutation = useMutation({
    mutationFn: (body: string) => chatApi.send(activeId, body),
    onSettled: () => queryClient.invalidateQueries({ queryKey: chatKeys.messages(activeId) }),
  })

  return {
    conversations,
    activeId,
    setActiveId,
    messages,
    send: (body: string) => sendMutation.mutate(body),
    error: sendMutation.error,
  }
}

/** Unread messages across your conversations (sidebar badge). */
export function useUnreadMessages(): number {
  const { organization } = useSession()
  const query = useQuery({
    queryKey: chatKeys.conversations,
    queryFn: chatApi.conversations,
    enabled: !!organization,
    refetchInterval: 30_000,
  })
  return (query.data ?? []).reduce((sum, conversation) => sum + conversation.unread_count, 0)
}
