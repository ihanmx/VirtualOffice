import { describe, expect, it } from 'vitest'
import type { WorldPlayer } from '../types/world.types'
import { audienceOf } from './proximity'

const player = (id: string, x: number, y: number, room: string): WorldPlayer => ({
  id,
  userId: `u-${id}`,
  name: id,
  role: 'student',
  x,
  y,
  dir: 'down',
  room,
})

describe('audienceOf', () => {
  it('in the lobby: only people within 3 tiles, not people inside rooms', () => {
    const players = [
      player('me', 10, 10, 'lobby'),
      player('near', 13, 12, 'lobby'),
      player('far', 14, 10, 'lobby'),
      player('studio', 11, 9, 'studio-a'),
    ]
    expect(audienceOf(players, 'me')).toEqual(['u-near'])
  })

  it('in a room: everyone in that room (a meeting), however far', () => {
    const players = [
      player('me', 2, 2, 'studio-a'),
      player('a', 10, 7, 'studio-a'),
      player('b', 3, 3, 'studio-b'),
    ]
    expect(audienceOf(players, 'me')).toEqual(['u-a'])
  })
})
