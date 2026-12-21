import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { officeApi, officeKeys, type OfficeRoomInput } from '../api/office.api'

/** The organization's offices, the chosen one with its rooms, and room changes (Rooms page). */
export function useOffice(officeId: string | undefined) {
  const queryClient = useQueryClient()
  const offices = useQuery({ queryKey: officeKeys.list(), queryFn: officeApi.list })
  const id = officeId ?? offices.data?.[0]?.id
  const office = useQuery({
    queryKey: officeKeys.one(id ?? ''),
    queryFn: () => officeApi.get(id!),
    enabled: !!id,
  })
  const onSuccess = () => void queryClient.invalidateQueries({ queryKey: officeKeys.all })

  const create = useMutation({
    mutationFn: (room: OfficeRoomInput) => officeApi.createRoom(id!, room),
    onSuccess,
  })
  const update = useMutation({
    mutationFn: ({ roomId, room }: { roomId: string; room: OfficeRoomInput }) =>
      officeApi.updateRoom(id!, roomId, room),
    onSuccess,
  })
  const remove = useMutation({
    mutationFn: (roomId: string) => officeApi.deleteRoom(id!, roomId),
    onSuccess,
  })

  return { offices, office, officeId: id, create, update, remove }
}

/** Creating, renaming and deleting offices (workspaces). */
export function useOfficeActions() {
  const queryClient = useQueryClient()
  const onSuccess = () => void queryClient.invalidateQueries({ queryKey: officeKeys.all })
  return {
    create: useMutation({ mutationFn: officeApi.create, onSuccess }),
    rename: useMutation({
      mutationFn: ({ id, name }: { id: string; name: string }) => officeApi.rename(id, name),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: officeApi.remove, onSuccess }),
  }
}
