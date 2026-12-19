import { readFileSync } from 'node:fs'
import { z } from 'zod'

/** Roles inside an organization (SRS §3), as in the world token. */
export const ROLES = ['super_admin', 'org_admin', 'mentor', 'student', 'guest'] as const
export type Role = (typeof ROLES)[number]

export interface MapRoom {
  id: string
  name: string
  /** Tile rectangle: x, y = top-left tile; w, h in tiles. */
  x: number
  y: number
  w: number
  h: number
  color: string
  /** Restricted rooms only admit `roles` (SRS §7 FR-VO-03). */
  access: 'public' | 'restricted'
  roles: Role[]
}

export interface OfficeMap {
  width: number
  height: number
  tileSize: number
  /** 1 = wall / furniture. Index: y * width + x. */
  blocked: Uint8Array
  rooms: MapRoom[]
  spawn: { x: number; y: number }
  /** The original Tiled JSON, sent to clients so they draw the same map. */
  tiled: unknown
}

const property = z.object({
  name: z.string(),
  value: z.union([z.string(), z.number(), z.boolean()]),
})

const tiledSchema = z.object({
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  tilewidth: z.number().int().positive(),
  layers: z.array(
    z.discriminatedUnion('type', [
      z.object({ type: z.literal('tilelayer'), name: z.string(), data: z.array(z.number()) }),
      z.object({
        type: z.literal('objectgroup'),
        name: z.string(),
        objects: z.array(
          z.object({
            name: z.string(),
            x: z.number(),
            y: z.number(),
            width: z.number(),
            height: z.number(),
            properties: z.array(property).optional(),
          }),
        ),
      }),
    ]),
  ),
})

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/** Parse a Tiled map (orthogonal, layers `walls`, `rooms`, `spawns`). Throws on a broken map. */
export function parseOfficeMap(json: unknown): OfficeMap {
  const tiled = tiledSchema.parse(json)
  const tile = tiled.tilewidth
  const layer = (name: string) => tiled.layers.find((l) => l.name === name)

  const walls = layer('walls')
  if (walls?.type !== 'tilelayer') throw new Error('Map needs a "walls" tile layer')
  const blocked = Uint8Array.from(walls.data, (gid) => (gid === 0 ? 0 : 1))

  const roomLayer = layer('rooms')
  if (roomLayer?.type !== 'objectgroup') throw new Error('Map needs a "rooms" object layer')
  const rooms = roomLayer.objects.map((object): MapRoom => {
    const props = Object.fromEntries(
      (object.properties ?? []).map((p) => [p.name, String(p.value)]),
    )
    return {
      id: slug(object.name),
      name: object.name,
      x: Math.round(object.x / tile),
      y: Math.round(object.y / tile),
      w: Math.round(object.width / tile),
      h: Math.round(object.height / tile),
      color: props.color ?? '#9aa3b5',
      access: props.access === 'restricted' ? 'restricted' : 'public',
      roles: (props.roles ?? '').split(',').filter((r): r is Role => ROLES.includes(r as Role)),
    }
  })

  const spawns = layer('spawns')
  const point = spawns?.type === 'objectgroup' ? spawns.objects[0] : undefined
  const spawn = point
    ? { x: Math.floor(point.x / tile), y: Math.floor(point.y / tile) }
    : { x: Math.floor(tiled.width / 2), y: Math.floor(tiled.height / 2) }

  return {
    width: tiled.width,
    height: tiled.height,
    tileSize: tile,
    blocked,
    rooms,
    spawn,
    tiled: json,
  }
}

export function loadOfficeMap(
  file = new URL('../../maps/office.json', import.meta.url),
): OfficeMap {
  return parseOfficeMap(JSON.parse(readFileSync(file, 'utf8')))
}

export const isInside = (map: OfficeMap, x: number, y: number) =>
  Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < map.width && y < map.height

export const isBlocked = (map: OfficeMap, x: number, y: number) =>
  !isInside(map, x, y) || map.blocked[y * map.width + x] === 1

/** The room containing the tile, or null (walls, doorways). */
export function roomAt(map: OfficeMap, x: number, y: number): MapRoom | null {
  return map.rooms.find((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) ?? null
}

export const mayEnter = (room: MapRoom | null, role: Role) =>
  !room || room.access === 'public' || room.roles.includes(role)
