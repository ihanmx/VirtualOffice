import type { ReactNode } from 'react'
import type { AvatarTone } from '@/shared/components/atoms'

/** Someone online in the virtual office and the room they are in. */
export interface OnlineMember {
  name: string
  tone?: AvatarTone
  place: string
}

/** A video tile in your proximity call. */
export interface CallParticipant {
  /** Stable key (user id) when known. */
  id?: string
  name: string
  /** Shown on the tile instead of the name (e.g. "You"). */
  isYou?: boolean
  /** Tile gradient class. */
  gradient: string
  /** Live video element, shown instead of the initials. */
  video?: ReactNode
  speaking?: boolean
  muted?: boolean
  /** Raised hand (meeting rooms). */
  hand?: boolean
}

/** What the virtual office page shows (until the PixiJS world and LiveKit are connected). */
export interface OfficeSnapshot {
  name: string
  currentRoom: string
  onlineCount: number
  online: OnlineMember[]
  call: CallParticipant[]
  /** Rooms an access link can open. */
  rooms: string[]
}
