import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'

/**
 * Offices (workspaces) and their rooms (docs/api/backend/07-API-REFERENCE.md, "Offices
 * (workspaces) and rooms"). A room is a rectangle on the office map; the world server applies
 * changes live.
 */
const bounds = z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() })

export const officeRoomSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    privacy: z.enum(['public', 'private']).catch('public'),
    bounds,
    guests_allowed: z.boolean().default(false),
    microphone_allowed: z.boolean().default(true),
    camera_allowed: z.boolean().default(true),
    screen_share_allowed: z.boolean().default(true),
    recording_allowed: z.boolean().default(false),
  })
  .loose()

export const officeSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    map: z.object({ width: z.number(), height: z.number() }).loose(),
    rooms: z.array(officeRoomSchema).default([]),
  })
  .loose()

export type Office = z.infer<typeof officeSchema>
export type OfficeRoom = z.infer<typeof officeRoomSchema>
export type Bounds = z.infer<typeof bounds>

export interface OfficeRoomInput {
  name?: string
  privacy?: 'public' | 'private'
  bounds?: Bounds
  guests_allowed?: boolean
  microphone_allowed?: boolean
  camera_allowed?: boolean
  screen_share_allowed?: boolean
  recording_allowed?: boolean
}

export const officeKeys = {
  all: ['offices'] as const,
  list: () => [...officeKeys.all, organizationContext.get()] as const,
  one: (id: string) => [...officeKeys.all, organizationContext.get(), id] as const,
}

const workspace = (id: string, path = '') =>
  organizationContext.path(`/workspaces/${encodeURIComponent(id)}${path}`)

export const officeApi = {
  list(): Promise<{ id: string; name: string }[]> {
    return ApiClient.getAll(organizationContext.path('/workspaces'), {
      schema: z.object({ id: z.string(), name: z.string() }).loose(),
    })
  },
  get(id: string): Promise<Office> {
    return ApiClient.get(workspace(id), { schema: officeSchema })
  },
  /** A new office; without a map the server gives it its default map. */
  create(name: string): Promise<Office> {
    return ApiClient.post(
      organizationContext.path('/workspaces'),
      { name },
      { schema: officeSchema },
    )
  },
  rename(id: string, name: string): Promise<Office> {
    return ApiClient.put(workspace(id), { name }, { schema: officeSchema })
  },
  remove(id: string): Promise<void> {
    return ApiClient.delete(workspace(id))
  },
  createRoom(officeId: string, room: OfficeRoomInput): Promise<OfficeRoom> {
    return ApiClient.post(workspace(officeId, '/rooms'), room, { schema: officeRoomSchema })
  },
  updateRoom(officeId: string, roomId: string, room: OfficeRoomInput): Promise<OfficeRoom> {
    return ApiClient.put(workspace(officeId, `/rooms/${encodeURIComponent(roomId)}`), room, {
      schema: officeRoomSchema,
    })
  },
  deleteRoom(officeId: string, roomId: string): Promise<void> {
    return ApiClient.delete(workspace(officeId, `/rooms/${encodeURIComponent(roomId)}`))
  },
}
