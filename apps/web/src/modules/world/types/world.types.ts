import type { Role } from '@/modules/auth'

export interface Tile {
  x: number
  y: number
}

export interface WorldRoom {
  id: string
  name: string
  /** Tile rectangle. */
  x: number
  y: number
  w: number
  h: number
  color: string
  /** public / members = members, guests = also guests, private = only 
oles. */
  access: 'public' | 'members' | 'guests' | 'private'
  roles: Role[]
}

export interface WorldMap {
  width: number
  height: number
  tileSize: number
  /** 1 = wall / furniture; index y * width + x. */
  blocked: Uint8Array
  rooms: WorldRoom[]
}

export interface WorldPlayer {
  /** Colyseus session id. */
  id: string
  userId: string
  name: string
  role: string
  x: number
  y: number
  dir: string
  /** Room id, "" between rooms. */
  room: string
}

/**
 * connecting → connected; offline = the world server can't be reached (retrying);
 * replaced = the office was opened in another tab (this tab stops).
 */
export type WorldStatus = 'connecting' | 'connected' | 'offline' | 'replaced'

export interface WorldSnapshot {
  status: WorldStatus
  map: WorldMap | null
  players: WorldPlayer[]
  /** Your session id. */
  selfId: string | null
  /** Your predicted tile (moves at once; the server corrects it if it refuses a step). */
  self: Tile | null
  /** The room you are in, or the last one (doorways belong to no room). */
  selfRoom: string | null
  /** Recordings running in the office now. */
  recordings: WorldRecording[]
}

export interface WorldRecording {
  id: string
  /** Room id it was started in ("" = open space). */
  room: string
  /** Host name. */
  by: string
}
