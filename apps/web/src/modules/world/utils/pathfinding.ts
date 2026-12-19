import EasyStar from 'easystarjs'
import type { Tile, WorldMap } from '../types/world.types'
import { isWalkable } from './worldMap'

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
