import type { StatusTone } from '@/shared/components/molecules'
import type { Bounds, OfficeRoom, OfficeRoomInput } from '../api/office.api'
import type { Room, RoomAccess, RoomRules } from '../types/admin.types'

/** Where a new room can go: the map's quarters and middle, if no room overlaps them yet. */
export const AREA_SLOTS = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight', 'middle'] as const

export function freeAreas(
  map: { width: number; height: number },
  rooms: OfficeRoom[],
): { id: (typeof AREA_SLOTS)[number]; bounds: Bounds }[] {
  const w = Math.floor(map.width / 2)
  const h = Math.floor(map.height / 2)
  const slots: Record<(typeof AREA_SLOTS)[number], Bounds> = {
    topLeft: { x: 0, y: 0, w, h },
    topRight: { x: map.width - w, y: 0, w, h },
    bottomLeft: { x: 0, y: map.height - h, w, h },
    bottomRight: { x: map.width - w, y: map.height - h, w, h },
    middle: { x: Math.floor(w / 2), y: Math.floor(h / 2), w, h },
  }
  const overlaps = (a: Bounds, b: Bounds) =>
    a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
  return AREA_SLOTS.filter((id) => !rooms.some((room) => overlaps(room.bounds, slots[id]))).map(
    (id) => ({ id, bounds: slots[id] }),
  )
}

/** Backend room → room card. "Members only" has no backend flag: public rooms show as public. */
export const toRoomCard = (room: OfficeRoom): Room => ({
  id: room.id,
  name: room.name,
  access: room.privacy === 'private' ? 'private' : room.guests_allowed ? 'guests' : 'public',
  rules: {
    private: room.privacy === 'private',
    allowGuests: room.guests_allowed,
    microphone: room.microphone_allowed,
    camera: room.camera_allowed,
    screenShare: room.screen_share_allowed,
    recording: room.recording_allowed,
  },
  // TODO(realtime): who is inside comes from the world server's presence.
  inside: [],
})

export const toRoomInput = (rules: RoomRules): OfficeRoomInput => ({
  privacy: rules.private ? 'private' : 'public',
  guests_allowed: rules.allowGuests,
  microphone_allowed: rules.microphone,
  camera_allowed: rules.camera,
  screen_share_allowed: rules.screenShare,
  recording_allowed: rules.recording,
})

/** Choices for a new room (the backend has public or private, and "guests allowed"). */
export const ROOM_ACCESS: RoomAccess[] = ['public', 'private', 'guests']

export const ROOM_ACCESS_TONES: Record<RoomAccess, StatusTone> = {
  public: 'success',
  members: 'info',
  private: 'error',
  guests: 'warning',
}

export const ROOM_RULE_KEYS: (keyof RoomRules)[] = [
  'private',
  'allowGuests',
  'microphone',
  'camera',
  'screenShare',
  'recording',
]

/** Default rules for a new room with the chosen access. */
export const rulesFor = (access: RoomAccess): RoomRules => ({
  private: access === 'private',
  allowGuests: access === 'guests',
  microphone: true,
  camera: true,
  screenShare: true,
  recording: false,
})
