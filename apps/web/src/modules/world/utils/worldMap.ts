import type { Role } from '@/modules/auth'
import type { BackendMap, BackendRoom } from '../schema/world.schema'
import type { Tile, WorldMap, WorldRoom } from '../types/world.types'

const TILE = 32
const ROOM_COLORS = { public: '#4f8cff', private: '#f59e0b' } as const

/**
 * The backend's map and rooms (welcome / layout) → what the client draws and predicts with.
 * Walls are the `obstacles` rectangles plus solid furniture. A room you may not enter
 * (`can_enter: false`) is private with no roles, so you never walk into it.
 */
export function parseWorldMap(map: BackendMap, rooms: BackendRoom[]): WorldMap {
  const blocked = new Uint8Array(map.width * map.height)
  const fill = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => {
    for (let ty = y; ty < y + h; ty++)
      for (let tx = x; tx < x + w; tx++)
        if (tx >= 0 && ty >= 0 && tx < map.width && ty < map.height)
          blocked[ty * map.width + tx] = 1
  }
  map.obstacles.forEach(fill)
  map.furniture.filter((item) => item.solid).forEach(fill)

  const worldRooms: WorldRoom[] = rooms.map((room) => ({
    id: room.id,
    name: room.name,
    x: room.bounds.x,
    y: room.bounds.y,
    w: room.bounds.w,
    h: room.bounds.h,
    color: ROOM_COLORS[room.privacy],
    access: room.can_enter ? (room.privacy === 'private' ? 'members' : 'public') : 'private',
    roles: [],
  }))

  return {
    width: map.width,
    height: map.height,
    tileSize: TILE,
    blocked,
    rooms: worldRooms,
    walls: map.obstacles.map(({ x, y, w, h }) => ({ x, y, w, h })),
    furniture: map.furniture.map(({ x, y, w, h, kind, solid }) => ({ x, y, w, h, kind, solid })),
  }
}

export const isBlocked = (map: WorldMap, { x, y }: Tile) =>
  x < 0 || y < 0 || x >= map.width || y >= map.height || map.blocked[y * map.width + x] === 1

export const roomAt = (map: WorldMap, { x, y }: Tile): WorldRoom | null =>
  map.rooms.find((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) ?? null

/**
 * The same rule the server applies (apps/world mayEnter): public / members = every member,
 * guests = members and guests, private = only the room's roles. Used to predict and path-find.
 */
export const mayEnter = (map: WorldMap, tile: Tile, role: string) => {
  const room = roomAt(map, tile)
  if (!room || room.access === 'guests') return true
  if (room.access === 'private') return room.roles.includes(role as Role)
  return role !== 'guest'
}

export const isWalkable = (map: WorldMap, tile: Tile, role: string) =>
  !isBlocked(map, tile) && mayEnter(map, tile, role)
