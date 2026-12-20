import { describe, expect, it } from 'vitest'
import { findPath } from './pathfinding'
import { isWalkable, parseWorldMap, roomAt } from './worldMap'

/**
 * 7×5 map:            row 0  #######
 * # wall, . floor     row 1  #..#..#   left room "Open", right room "Desks" (mentors only)
 * door at (3, 2)      row 2  #.....#
 *                     row 3  #..#..#
 *                     row 4  #######
 */
const backendMap = {
  width: 7,
  height: 5,
  obstacles: [
    { x: 0, y: 0, w: 7, h: 1 },
    { x: 0, y: 4, w: 7, h: 1 },
    { x: 0, y: 1, w: 1, h: 3 },
    { x: 6, y: 1, w: 1, h: 3 },
  ],
  furniture: [
    { x: 3, y: 1, w: 1, h: 1, kind: 'plant', solid: true },
    { x: 3, y: 3, w: 1, h: 1, kind: 'plant', solid: true },
    { x: 1, y: 3, w: 1, h: 1, kind: 'rug', solid: false },
  ],
}
const rooms = (deskAccess: boolean) => [
  {
    id: 'open',
    name: 'Open',
    privacy: 'public' as const,
    bounds: { x: 1, y: 1, w: 2, h: 3 },
    can_enter: true,
  },
  {
    id: 'desks',
    name: 'Desks',
    privacy: 'private' as const,
    bounds: { x: 4, y: 1, w: 2, h: 3 },
    can_enter: deskAccess,
  },
]

const map = parseWorldMap(backendMap, rooms(true))
const locked = parseWorldMap(backendMap, rooms(false))

describe('parseWorldMap', () => {
  it('reads walls, solid furniture and rooms', () => {
    expect(map.rooms.map((r) => [r.id, r.access])).toEqual([
      ['open', 'public'],
      ['desks', 'members'],
    ])
    expect(roomAt(map, { x: 4, y: 2 })?.name).toBe('Desks')
    expect(isWalkable(map, { x: 0, y: 0 }, 'student')).toBe(false)
    expect(isWalkable(map, { x: 3, y: 1 }, 'student')).toBe(false)
    expect(isWalkable(map, { x: 1, y: 3 }, 'student')).toBe(true)
  })

  it('keeps you out of rooms the server says you may not enter', () => {
    expect(isWalkable(locked, { x: 4, y: 2 }, 'student')).toBe(false)
    expect(isWalkable(map, { x: 4, y: 2 }, 'student')).toBe(true)
  })
})

describe('findPath', () => {
  it('walks through the door, one tile at a time', () => {
    const path = findPath(map, 'mentor', { x: 1, y: 1 }, { x: 5, y: 3 })
    expect(path.at(-1)).toEqual({ x: 5, y: 3 })
    expect(path).toContainEqual({ x: 3, y: 2 })
    for (const [i, step] of path.entries()) {
      const prev = i === 0 ? { x: 1, y: 1 } : path[i - 1]!
      expect(Math.abs(step.x - prev.x) + Math.abs(step.y - prev.y)).toBe(1)
    }
  })

  it('finds no way into a room the role may not enter', () => {
    expect(findPath(locked, 'student', { x: 1, y: 1 }, { x: 5, y: 3 })).toEqual([])
  })
})
