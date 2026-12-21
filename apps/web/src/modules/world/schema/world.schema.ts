import { z } from 'zod'

/**
 * The backend world server's WebSocket protocol (docs/api/backend/06-API-GUIDE.md, "Real-time: the
 * office"): JSON messages with a `t` type. Unknown fields are kept loose.
 */

/** `POST /orgs/{org}/workspaces/{ws}/world-token`: single-use, valid 120 s. */
export const worldTokenSchema = z.object({
  token: z.string().min(1),
  url: z.string().min(1),
})

const rect = z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() })

export const backendMapSchema = z
  .object({
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    spawn: z.object({ x: z.number(), y: z.number() }).nullish(),
    theme: z.string().nullish(),
    obstacles: z.array(rect).default([]),
    furniture: z
      .array(rect.extend({ kind: z.string(), solid: z.boolean().default(false) }).loose())
      .default([]),
  })
  .loose()

export const backendRoomSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    privacy: z.enum(['public', 'private']).catch('public'),
    bounds: rect,
    can_enter: z.boolean().default(true),
  })
  .loose()

/** A player: `{id, name, role, guest, avatar, x, y, dir, status}`. */
export const backendPlayerSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    role: z.string().default('student'),
    guest: z.boolean().default(false),
    avatar: z.object({ color: z.string().nullish() }).loose().nullish().catch(null),
    x: z.number().int(),
    y: z.number().int(),
    dir: z.string().default('down'),
    status: z.string().default('available'),
  })
  .loose()

export const welcomeSchema = z.object({
  t: z.literal('welcome'),
  self: z.string(),
  map: backendMapSchema,
  rooms: z.array(backendRoomSchema).default([]),
  players: z.array(backendPlayerSchema).default([]),
})

/** One position change in a `state` message: the server sends `[id, x, y, dir]`. */
export const moveSchema = z
  .tuple([z.string(), z.number().int(), z.number().int(), z.string().optional()])
  .transform(([id, x, y, dir]) => ({ id, x, y, dir }))

export type BackendMap = z.infer<typeof backendMapSchema>
export type BackendRoom = z.infer<typeof backendRoomSchema>
export type BackendPlayer = z.infer<typeof backendPlayerSchema>
