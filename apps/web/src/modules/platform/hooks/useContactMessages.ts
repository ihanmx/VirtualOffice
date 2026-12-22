import { useMutation, useMutationState, useQueryClient } from '@tanstack/react-query'
import i18n from 'i18next'
import { usePagedList } from '@/shared/hooks/usePagedList'
import { WAITING_REFRESH_MS } from './useOrganizations'
import { messagesApi, type MessageStatus } from '../api/messages.api'
import { platformKeys } from '../api/platform.api'

const SET_HANDLED = ['platform', 'messages', 'set-handled'] as const

/** Website messages that wait for an answer, or that were handled. */
export function useContactMessages(status: MessageStatus) {
  return usePagedList(
    [...platformKeys.messages, status],
    (page) => messagesApi.page(status, page),
    {
      refetchInterval: status === 'open' ? WAITING_REFRESH_MS : undefined,
    },
  )
}

/** How many messages wait for an answer (shares the Messages page's request). */
export function useOpenMessageCount(): number | undefined {
  const { items, meta } = useContactMessages('open')
  return typeof meta?.open === 'number' ? meta.open : items.length
}

/** Mark a message handled, or open again. The card is see-through until the lists are updated. */
export function useSetMessageHandled() {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationKey: SET_HANDLED,
    mutationFn: ({ id, handled }: { id: string; handled: boolean }) =>
      messagesApi.setHandled(id, handled),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: platformKeys.overview })
      // Awaited: the message leaves its list before the card stops waiting.
      return queryClient.invalidateQueries({ queryKey: platformKeys.messages })
    },
    meta: {
      pending: false,
      success: (_data, variables) =>
        (variables as { handled: boolean }).handled
          ? i18n.t('feedback.platform.messageHandled')
          : i18n.t('feedback.platform.messageOpened'),
    },
  })
  const savingIds = useMutationState({
    filters: { mutationKey: SET_HANDLED, status: 'pending' },
    select: ({ state }) => (state.variables as { id: string }).id,
  })
  return { setHandled: mutation.mutate, savingIds }
}
