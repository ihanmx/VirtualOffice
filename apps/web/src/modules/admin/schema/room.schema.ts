import { z } from 'zod'
import { ROOM_ACCESS } from '../utils/rooms'

/** New room (UI only). Messages are i18n keys. */
export const roomSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: 'admin.rooms.errors.name' })
    .max(40, { error: 'admin.rooms.errors.nameLong' }),
  access: z.string().refine((value) => (ROOM_ACCESS as string[]).includes(value), {
    error: 'admin.rooms.errors.access',
  }),
})

export type RoomForm = z.infer<typeof roomSchema>
