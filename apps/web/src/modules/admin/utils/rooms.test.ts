import { describe, expect, it } from 'vitest'
import { ROOM_VISUALS, roomVisual } from '@/shared/utils/roomVisual'
import { accessFromRules, rulesFor } from './rooms'

describe('roomVisual', () => {
  it('repeats the six colours in order for added rooms', () => {
    expect(ROOM_VISUALS).toHaveLength(6)
    expect(roomVisual(6)).toBe(roomVisual(0))
    expect(roomVisual(13)).toBe(roomVisual(1))
  })
})

describe('accessFromRules', () => {
  it('lets "Private room" and "Allow guests" decide the badge', () => {
    expect(accessFromRules({ ...rulesFor('public'), private: true }, 'public')).toBe('private')
    expect(accessFromRules({ ...rulesFor('public'), allowGuests: true }, 'public')).toBe('guests')
  })

  it('keeps public, otherwise falls back to members only', () => {
    expect(accessFromRules(rulesFor('public'), 'public')).toBe('public')
    expect(accessFromRules(rulesFor('members'), 'private')).toBe('members')
  })
})
