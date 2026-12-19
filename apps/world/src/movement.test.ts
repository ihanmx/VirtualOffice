import { describe, expect, it } from 'vitest'
import { isBlocked, loadTemplates, roomAt } from './map/officeMap.ts'
import { checkStep, freeTileNear, MIN_STEP_MS } from './movement.ts'
import { OfficeStore } from './offices/officeStore.ts'

const map = new OfficeStore(loadTemplates()).map('org-test') // default: Small team template
const student = (x: number, y: number) => ({ x, y, role: 'student' as const, lastStepAt: 0 })
const mentor = (x: number, y: number) => ({ x, y, role: 'mentor' as const, lastStepAt: 0 })
const NOW = 10_000

describe('office map', () => {
  it('has the rooms, walls and spawn of the office', () => {
    expect(map.rooms.map((r) => r.name)).toEqual([
      'Studio A',
      'Studio B',
      'Focus room',
      'Lobby',
      'Lounge',
      'Mentor desks',
    ])
    expect(roomAt(map, map.spawn.x, map.spawn.y)?.name).toBe('Lobby')
    expect(isBlocked(map, 0, 0)).toBe(true)
    expect(isBlocked(map, -1, 5)).toBe(true)
    expect(isBlocked(map, map.spawn.x, map.spawn.y)).toBe(false)
  })
})

describe('checkStep — server-side movement rules (SRS §13.4)', () => {
  it('accepts a step to a free neighbour tile', () => {
    expect(checkStep(map, student(20, 12), { x: 21, y: 12 }, NOW)).toBeNull()
  })

  it('rejects jumps, diagonal moves and walls', () => {
    expect(checkStep(map, student(20, 12), { x: 25, y: 12 }, NOW)).toBe('not_adjacent')
    expect(checkStep(map, student(20, 12), { x: 21, y: 13 }, NOW)).toBe('not_adjacent')
    expect(checkStep(map, student(20, 14), { x: 20, y: 15 }, NOW)).toBe('blocked') // wall at y=15
    expect(checkStep(map, student(1, 12), { x: 0, y: 12 }, NOW)).toBe('blocked') // outer wall
  })

  it('keeps students out of the restricted Mentor desks; mentors may enter', () => {
    // Door into Mentor desks at (29, 15); the room starts at y = 16.
    expect(checkStep(map, student(29, 15), { x: 29, y: 16 }, NOW)).toBe('restricted_room')
    expect(checkStep(map, mentor(29, 15), { x: 29, y: 16 }, NOW)).toBeNull()
  })

  it('rejects steps faster than walking pace', () => {
    const walker = { ...student(20, 12), lastStepAt: NOW - MIN_STEP_MS + 10 }
    expect(checkStep(map, walker, { x: 21, y: 12 }, NOW)).toBe('too_fast')
  })
})

describe('freeTileNear', () => {
  it('skips taken tiles and walls', () => {
    const taken = (x: number, y: number) => x === map.spawn.x && y === map.spawn.y
    const tile = freeTileNear(map, map.spawn, taken)
    expect(tile).not.toEqual(map.spawn)
    expect(isBlocked(map, tile.x, tile.y)).toBe(false)
  })
})
