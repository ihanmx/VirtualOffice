import { ROLES, type Role } from '@/modules/auth'
import { tiledMapSchema } from '../schema/world.schema'
import type { Tile, WorldMap, WorldRoom } from '../types/world.types'

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/** The Tiled map from the world server → what the client draws and predicts with. */
export function parseWorldMap(json: unknown): WorldMap {
  const tiled = tiledMapSchema.parse(json)
  const tile = tiled.tilewidth
  const layer = (name: string) => tiled.layers.find((l) => l.name === name)

  const walls = layer('walls')
  const blocked =
    walls?.type === 'tilelayer'
      ? Uint8Array.from(walls.data, (gid) => (gid === 0 ? 0 : 1))
      : new Uint8Array(tiled.width * tiled.height)

  const roomLayer = layer('rooms')
  const rooms: WorldRoom[] =
    roomLayer?.type === 'objectgroup'
      ? roomLayer.objects.map((object) => {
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
            roles: (props.roles ?? '')
              .split(',')
              .filter((r): r is Role => (ROLES as readonly string[]).includes(r)),
          }
        })
      : []

  return { width: tiled.width, height: tiled.height, tileSize: tile, blocked, rooms }
}

export const isBlocked = (map: WorldMap, { x, y }: Tile) =>
  x < 0 || y < 0 || x >= map.width || y >= map.height || map.blocked[y * map.width + x] === 1

export const roomAt = (map: WorldMap, { x, y }: Tile): WorldRoom | null =>
  map.rooms.find((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) ?? null

/** The same rule the server applies; used to predict and to path around closed rooms. */
export const mayEnter = (map: WorldMap, tile: Tile, role: string) => {
  const room = roomAt(map, tile)
  return !room || room.access === 'public' || room.roles.includes(role as Role)
}

export const isWalkable = (map: WorldMap, tile: Tile, role: string) =>
  !isBlocked(map, tile) && mayEnter(map, tile, role)
