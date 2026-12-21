import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { toChatMessages, usePendingMessages } from '@/modules/chat'
import { guestApi, guestKeys } from '../api/guest.api'

/** While waiting for a host, check this often. */
const WAITING_REFRESH_MS = 3_000
const ADMITTED_REFRESH_MS = 30_000

/** A guest's visit: waiting for a host, admitted (the office), or refused/ended. */
export function useGuestVisit() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const visit = useQuery({
    queryKey: guestKeys.visit,
    queryFn: guestApi.visit,
    retry: false,
    refetchInterval: (query) =>
      query.state.data?.status === 'waiting'
        ? WAITING_REFRESH_MS
        : query.state.data?.status === 'admitted'
          ? ADMITTED_REFRESH_MS
          : false,
  })
  const leave = useMutation({
    mutationFn: guestApi.leave,
    onSettled: () => {
      queryClient.removeQueries({ queryKey: guestKeys.visit })
      void navigate(paths.home, { replace: true })
    },
    // The button spins; leaving the page is the result.
    meta: { pending: false, success: false },
  })
  return { visit, leave }
}

/** Hosts: guests waiting to be let in, checked every few seconds. */
export function useWaitingGuests(organizationId: string | undefined) {
  const queryClient = useQueryClient()
  const waiting = useQuery({
    queryKey: guestKeys.waiting(organizationId),
    queryFn: guestApi.waiting,
    enabled: !!organizationId,
    refetchInterval: 5_000,
  })
  const onSettled = () =>
    void queryClient.invalidateQueries({ queryKey: guestKeys.waiting(organizationId) })
  // The guest's buttons spin and the lobby shows any error.
  const admit = useMutation({
    mutationFn: guestApi.admit,
    onSettled,
    meta: { pending: false, success: 'feedback.guests.admitted', error: false },
  })
  const deny = useMutation({
    mutationFn: guestApi.deny,
    onSettled,
    meta: { pending: false, success: 'feedback.guests.denied', error: false },
  })
  return { waiting, admit, deny }
}

/** A guest's room chat (only when their link allows chat). */
export function useGuestRoomChat(roomId: string, guestId: string, enabled: boolean) {
  const queryClient = useQueryClient()
  const key = ['guest', 'messages', roomId]
  const messages = useQuery({
    queryKey: key,
    queryFn: () => guestApi.messages(roomId),
    enabled,
    refetchInterval: 5_000,
  })
  const sendKey = ['guest', 'send', roomId]
  const send = useMutation({
    mutationKey: sendKey,
    mutationFn: (body: string) => guestApi.send(roomId, body),
    // Returned so the message stays "sending" until the refreshed thread shows it.
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
    meta: { pending: false, success: false, error: false },
  })
  const pending = usePendingMessages(sendKey)
  return {
    messages: useMemo(
      () => [...toChatMessages(messages.data ?? [], guestId), ...pending],
      [messages.data, guestId, pending],
    ),
    send: (body: string) => send.mutate(body),
    error: send.error?.message,
  }
}
