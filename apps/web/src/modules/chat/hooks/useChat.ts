import { useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useSession } from '@/modules/auth'
import { avatarToneFor } from '@/shared/components/atoms/Avatar/avatar.utils'
import type { ChatMessage, Conversation } from '@/shared/types/chat'
import { chatApi, chatKeys, type ConversationDto, type MessageDto } from '../api/chat.api'

/** No realtime chat channel in the backend: the open conversation is refreshed this often. */
const REFRESH_MS = 5_000

/** Backend messages → the chat thread; `myId` marks your own (membership or guest id). */
export function toChatMessages(rows: MessageDto[], myId: string | undefined): ChatMessage[] {
  return rows.map((m) => ({
    id: m.id,
    author: m.sender?.name ?? '',
    tone: m.sender ? avatarToneFor(m.sender.name) : undefined,
    sentAt: new Date(m.created_at),
    body: m.body,
    mine: !!m.sender && m.sender.id === myId,
  }))
}

/** Messages you sent that the server hasn't confirmed yet (sends under `mutationKey`). */
export function usePendingMessages(mutationKey: readonly unknown[]): ChatMessage[] {
  const bodies = useMutationState({
    filters: { mutationKey, status: 'pending' },
    select: (mutation) => mutation.state.variables as string,
  })
  return useMemo(
    () =>
      bodies.map((body, i) => ({
        id: `pending-${i}`,
        author: '',
        sentAt: new Date(),
        body,
        mine: true,
        pending: true,
      })),
    [bodies],
  )
}

/** Open (or create) the direct conversation with one person, then show it with `open`. */
export function useStartConversation(open: (conversationId: string) => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (person: { id: string; name: string }) => chatApi.direct(person.id),
    onSuccess: async ({ id }, { name }) => {
      await queryClient.invalidateQueries({ queryKey: chatKeys.conversations })
      // The list may leave out a conversation without messages: show it anyway.
      queryClient.setQueryData<ConversationDto[]>(chatKeys.conversations, (old = []) =>
        old.some((item) => item.id === id)
          ? old
          : [...old, { id, kind: 'direct', name, unread_count: 0 }],
      )
      open(id)
    },
    // The chosen person's row spins and the dialog shows any error.
    meta: { pending: false, success: false, error: false },
  })
}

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
  // `?conversation=<id>` (from a message notification) opens that conversation; a pick made on the
  // page wins until the link changes again.
  const [searchParams] = useSearchParams()
  const linked = searchParams.get('conversation') ?? undefined
  const [picked, setPicked] = useState<{ id: string; link?: string }>()
  const activeId =
    (picked?.link === linked ? picked?.id : undefined) ?? linked ?? conversations[0]?.id ?? ''
  const setActiveId = (id: string) => setPicked({ id, link: linked })
  const start = useStartConversation(setActiveId)

  const messagesQuery = useQuery({
    queryKey: chatKeys.messages(activeId),
    queryFn: () => chatApi.messages(activeId),
    enabled: !!activeId,
    refetchInterval: REFRESH_MS,
  })
  const sendKey = ['chat', 'send', activeId]
  const sendMutation = useMutation({
    mutationKey: sendKey,
    mutationFn: (body: string) => chatApi.send(activeId, body),
    onSettled: () => queryClient.invalidateQueries({ queryKey: chatKeys.messages(activeId) }),
    // The message shows "Sending…" and the chat any error.
    meta: { pending: false, success: false, error: false },
  })
  const pending = usePendingMessages(sendKey)
  const messages = useMemo(
    () => [...toChatMessages(messagesQuery.data ?? [], membership?.membershipId), ...pending],
    [messagesQuery.data, membership?.membershipId, pending],
  )

  return {
    conversations,
    activeId,
    setActiveId,
    start,
    messages,
    send: (body: string) => sendMutation.mutate(body),
    error: sendMutation.error,
    loading: conversationsQuery.isLoading,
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

/** The chat of the office room you're in ("" = open area: none). */
export function useRoomChat(workspaceId: string | null, roomId: string) {
  const { membership } = useSession()
  const queryClient = useQueryClient()
  const conversation = useQuery({
    queryKey: ['chat', 'room', workspaceId, roomId],
    queryFn: () => chatApi.roomConversation(workspaceId ?? '', roomId),
    enabled: !!workspaceId && !!roomId,
    staleTime: Infinity,
  })
  const conversationId = conversation.data?.id ?? ''
  const messagesQuery = useQuery({
    queryKey: chatKeys.messages(conversationId),
    queryFn: () => chatApi.messages(conversationId),
    enabled: !!conversationId,
    refetchInterval: REFRESH_MS,
  })
  const sendKey = ['chat', 'send', conversationId]
  const send = useMutation({
    mutationKey: sendKey,
    mutationFn: (body: string) => chatApi.send(conversationId, body),
    onSettled: () => queryClient.invalidateQueries({ queryKey: chatKeys.messages(conversationId) }),
    // The message shows "Sending…" and the chat any error.
    meta: { pending: false, success: false, error: false },
  })
  const pending = usePendingMessages(sendKey)
  const messages = useMemo(
    () => [...toChatMessages(messagesQuery.data ?? [], membership?.membershipId), ...pending],
    [messagesQuery.data, membership?.membershipId, pending],
  )
  return {
    available: !!conversationId,
    messages,
    send: (body: string) => send.mutate(body),
    error: send.error?.message,
  }
}
