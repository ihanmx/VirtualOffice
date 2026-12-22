import EasyStar from 'easystarjs'
import type { Tile, WorldMap, WorldRoom } from '../types/world.types'
import { isWalkable, roomAt } from './worldMap'

/**
 * Click-to-move: the tiles to walk from `from` to `to` (excluding `from`), going around walls and
 * rooms this role may not enter; empty when unreachable. Four directions, like the server.
 */
export function findPath(map: WorldMap, role: string, from: Tile, to: Tile): Tile[] {
  if (!isWalkable(map, to, role)) return []
  const grid = Array.from({ length: map.height }, (_, y) =>
    Array.from({ length: map.width }, (_, x) => (isWalkable(map, { x, y }, role) ? 0 : 1)),
  )
  const finder = new EasyStar.js()
  finder.setGrid(grid)
  finder.setAcceptableTiles([0])
  finder.enableSync()
  let path: Tile[] = []
  finder.findPath(from.x, from.y, to.x, to.y, (found) => {
    path = found ? found.slice(1) : []
  })
  finder.calculate()
  return path
}

/** The way into a room, to the reachable tile nearest its middle; empty when there is none. */
export function findPathToRoom(
  map: WorldMap,
  role: string,
  from: Tile,
  room: WorldRoom,
  /** Tiles where someone already stands. */
  taken: Tile[] = [],
): Tile[] {
  const middle = { x: room.x + (room.w - 1) / 2, y: room.y + (room.h - 1) / 2 }
  const distance = (tile: Tile) => Math.abs(tile.x - middle.x) + Math.abs(tile.y - middle.y)
  const tiles = Array.from({ length: room.w * room.h }, (_, index) => ({
    x: room.x + (index % room.w),
    y: room.y + Math.floor(index / room.w),
  }))
    .filter(
      (tile) =>
        isWalkable(map, tile, role) &&
        roomAt(map, tile)?.id === room.id &&
        !taken.some((other) => other.x === tile.x && other.y === tile.y),
    )
    .sort((a, b) => distance(a) - distance(b))
  for (const tile of tiles) {
    const path = findPath(map, role, from, tile)
    if (path.length) return path
  }
  return []
}
