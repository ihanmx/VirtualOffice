import type { WorldPlayer } from '../types/world.types'

/** In open space (lobby, corridors) you hear people within this many tiles. */
export const HEARING_TILES = 3
/** Big shared spaces use proximity, not "whole room" calls. */
const OPEN_ROOMS = new Set(['', 'lobby'])

/** Same meeting room, or both in open space (lobby / corridors). */
export function sameSpace(roomA: string, roomB: string): boolean {
  return roomA === roomB || (OPEN_ROOMS.has(roomA) && OPEN_ROOMS.has(roomB))
}

/**
 * Who you are in a call with (SRS FR-VO-04 proximity audio, FR-VO-05 meetings):
 * everyone in the same room when you are in a room (a meeting), otherwise everyone within
 * HEARING_TILES of you. Returns their user ids.
 */
export function audienceOf(players: WorldPlayer[], selfId: string | null): string[] {
  const me = players.find((p) => p.id === selfId)
  if (!me) return []
  return players
    .filter((other) => other.id !== me.id && other.userId !== me.userId)
    .filter((other) =>
      OPEN_ROOMS.has(me.room)
        ? OPEN_ROOMS.has(other.room) &&
          Math.max(Math.abs(other.x - me.x), Math.abs(other.y - me.y)) <= HEARING_TILES
        : other.room === me.room,
    )
    .map((other) => other.userId)
}
