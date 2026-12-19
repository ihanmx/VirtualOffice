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
const rows = ['#######', '#..#..#', '#.....#', '#..#..#', '#######']
const T = 32
const fixture = {
  width: 7,
  height: 5,
  tilewidth: T,
  layers: [
    {
      type: 'tilelayer',
      name: 'walls',
      data: rows
        .join('')
        .split('')
        .map((c) => (c === '#' ? 2 : 0)),
    },
    {
      type: 'objectgroup',
      name: 'rooms',
      objects: [
        { name: 'Open', x: T, y: T, width: 2 * T, height: 3 * T, properties: [] },
        {
          name: 'Desks',
          x: 4 * T,
          y: T,
          width: 2 * T,
          height: 3 * T,
          properties: [
            { name: 'access', value: 'restricted' },
            { name: 'roles', value: 'mentor,org_admin' },
          ],
        },
      ],
    },
  ],
}

const map = parseWorldMap(fixture)

describe('parseWorldMap', () => {
  it('reads walls and rooms from the Tiled layers', () => {
    expect(map.rooms.map((r) => [r.id, r.access, r.roles])).toEqual([
      ['open', 'public', []],
      ['desks', 'restricted', ['mentor', 'org_admin']],
    ])
    expect(roomAt(map, { x: 4, y: 2 })?.name).toBe('Desks')
    expect(isWalkable(map, { x: 0, y: 0 }, 'student')).toBe(false)
  })

  it('applies room access like the server', () => {
    expect(isWalkable(map, { x: 4, y: 2 }, 'student')).toBe(false)
    expect(isWalkable(map, { x: 4, y: 2 }, 'mentor')).toBe(true)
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
    expect(findPath(map, 'student', { x: 1, y: 1 }, { x: 5, y: 3 })).toEqual([])
  })
})
