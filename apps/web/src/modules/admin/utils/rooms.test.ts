import { describe, expect, it } from 'vitest'
import { ROOM_VISUALS, roomVisual } from '@/shared/utils/roomVisual'
import { freeAreas, rulesFor, toRoomCard, toRoomInput } from './rooms'

describe('roomVisual', () => {
  it('repeats the six colours in order for added rooms', () => {
    expect(ROOM_VISUALS).toHaveLength(6)
    expect(roomVisual(6)).toBe(roomVisual(0))
    expect(roomVisual(13)).toBe(roomVisual(1))
  })
})

const room = {
  id: 'r1',
  name: 'Meeting room',
  privacy: 'public' as const,
  bounds: { x: 0, y: 0, w: 13, h: 9 },
  guests_allowed: true,
  microphone_allowed: true,
  camera_allowed: true,
  screen_share_allowed: false,
  recording_allowed: true,
}

describe('backend rooms', () => {
  it('shows "Private" and "Allow guests" as the badge and rules', () => {
    const card = toRoomCard(room)
    expect(card.access).toBe('guests')
    expect(card.rules).toMatchObject({ allowGuests: true, screenShare: false, recording: true })
    expect(toRoomCard({ ...room, privacy: 'private' }).access).toBe('private')
    expect(toRoomInput({ ...rulesFor('private') })).toMatchObject({
      privacy: 'private',
      guests_allowed: false,
    })
  })

  it('offers only map areas no room overlaps', () => {
    const areas = freeAreas({ width: 40, height: 25 }, [room])
    expect(areas.map((area) => area.id)).toEqual(['topRight', 'bottomLeft', 'bottomRight'])
  })
})
