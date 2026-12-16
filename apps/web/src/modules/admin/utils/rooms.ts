import type { StatusTone } from '@/shared/components/molecules'
import type { RoomAccess, RoomRules } from '../types/admin.types'

export const ROOM_ACCESS: RoomAccess[] = ['public', 'members', 'private', 'guests']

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

/**
 * Badge after editing rules: "Private" and "Allow guests" decide it; otherwise the room keeps
 * public / members-only (members-only if it was private or guest before).
 */
export const accessFromRules = (rules: RoomRules, previous: RoomAccess): RoomAccess => {
  if (rules.private) return 'private'
  if (rules.allowGuests) return 'guests'
  return previous === 'public' ? 'public' : 'members'
}
