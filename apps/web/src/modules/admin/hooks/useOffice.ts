import { useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query'
import i18n from 'i18next'
import { officeApi, officeKeys, type OfficeRoomInput } from '../api/office.api'

const CREATE_ROOM = ['rooms', 'create'] as const
const UPDATE_ROOM = ['rooms', 'update'] as const
const REMOVE_ROOM = ['rooms', 'remove'] as const

type UpdateRoom = { roomId: string; room: OfficeRoomInput }

/**
 * The organization's offices, the chosen one with its rooms, and room changes (Rooms page).
 * Rooms being created / saved / deleted are returned so the page can draw them as pending until
 * the list is refreshed.
 */
export function useOffice(officeId: string | undefined) {
  const queryClient = useQueryClient()
  const offices = useQuery({ queryKey: officeKeys.list(), queryFn: officeApi.list })
  const id = officeId ?? offices.data?.[0]?.id
  const office = useQuery({
    queryKey: officeKeys.one(id ?? ''),
    queryFn: () => officeApi.get(id!),
    enabled: !!id,
  })
  // Returning the promise keeps the mutation pending until the list shows the change.
  const onSettled = () => queryClient.invalidateQueries({ queryKey: officeKeys.all })

  const create = useMutation({
    mutationKey: CREATE_ROOM,
    mutationFn: (room: OfficeRoomInput) => officeApi.createRoom(id!, room),
    onSettled,
    meta: {
      pending: 'feedback.rooms.creating',
      success: (_data, room) =>
        i18n.t('feedback.rooms.created', { name: (room as OfficeRoomInput).name }),
    },
  })
  const update = useMutation({
    mutationKey: UPDATE_ROOM,
    mutationFn: ({ roomId, room }: UpdateRoom) => officeApi.updateRoom(id!, roomId, room),
    onSettled,
    meta: { success: 'feedback.rooms.updated' },
  })
  const remove = useMutation({
    mutationKey: REMOVE_ROOM,
    mutationFn: (roomId: string) => officeApi.deleteRoom(id!, roomId),
    onSettled,
    meta: { pending: 'feedback.deleting', success: 'feedback.rooms.deleted' },
  })

  const pending = {
    creating: useMutationState({
      filters: { mutationKey: CREATE_ROOM, status: 'pending' },
      select: (mutation) => mutation.state.variables as OfficeRoomInput,
    }),
    saving: useMutationState({
      filters: { mutationKey: UPDATE_ROOM, status: 'pending' },
      select: (mutation) => (mutation.state.variables as UpdateRoom).roomId,
    }),
    deleting: useMutationState({
      filters: { mutationKey: REMOVE_ROOM, status: 'pending' },
      select: (mutation) => mutation.state.variables as string,
    }),
  }

  return { offices, office, officeId: id, create, update, remove, pending }
}

/** Creating, renaming and deleting offices (workspaces). */
export function useOfficeActions() {
  const queryClient = useQueryClient()
  const onSettled = () => queryClient.invalidateQueries({ queryKey: officeKeys.all })
  return {
    create: useMutation({
      mutationFn: officeApi.create,
      onSettled,
      meta: {
        pending: 'feedback.offices.creating',
        success: (_data, name) => i18n.t('feedback.offices.created', { name }),
      },
    }),
    rename: useMutation({
      mutationFn: ({ id, name }: { id: string; name: string }) => officeApi.rename(id, name),
      onSettled,
      meta: { success: 'feedback.offices.renamed' },
    }),
    remove: useMutation({
      mutationFn: officeApi.remove,
      onSettled,
      meta: { pending: 'feedback.deleting', success: 'feedback.offices.deleted' },
    }),
  }
}
