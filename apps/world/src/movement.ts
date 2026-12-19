import { isBlocked, mayEnter, roomAt, type OfficeMap, type Role } from './map/officeMap.ts'

/** Fastest allowed walking pace: one tile per this many ms (anti speed-hack, SRS §7). */
export const MIN_STEP_MS = 90

export type StepRejection = 'not_adjacent' | 'blocked' | 'restricted_room' | 'too_fast'

export interface Walker {
  x: number
  y: number
  role: Role
  lastStepAt: number
}

/**
 * Server-side check of one step (SRS §13.4: users cannot enter restricted rooms or leave the
 * map through crafted requests). Movement is tile by tile, to one of the four neighbours.
 */
export function checkStep(
  map: OfficeMap,
  walker: Walker,
  to: { x: number; y: number },
  now: number,
): StepRejection | null {
  if (Math.abs(to.x - walker.x) + Math.abs(to.y - walker.y) !== 1) return 'not_adjacent'
  if (isBlocked(map, to.x, to.y)) return 'blocked'
  if (!mayEnter(roomAt(map, to.x, to.y), walker.role)) return 'restricted_room'
  if (now - walker.lastStepAt < MIN_STEP_MS) return 'too_fast'
  return null
}

/** A free tile near `from` (spawning when the spawn tile is taken or a wall). */
export function freeTileNear(
  map: OfficeMap,
  from: { x: number; y: number },
  taken: (x: number, y: number) => boolean,
): { x: number; y: number } {
  for (let radius = 0; radius < Math.max(map.width, map.height); radius++) {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== radius) continue
        const x = from.x + dx
        const y = from.y + dy
        if (!isBlocked(map, x, y) && !taken(x, y)) return { x, y }
      }
    }
  }
  return from
}
