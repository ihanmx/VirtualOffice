import { schema, t } from '@colyseus/schema'

/** One avatar in the office. Positions are tiles. Synced to every client in the room. */
export const Player = schema(
  {
    userId: t.string(),
    name: t.string(),
    role: t.string(),
    x: t.uint8(),
    y: t.uint8(),
    dir: t.string().default('down'),
    /** Id of the room the avatar stands in ("" = doorway / corridor). */
    room: t.string().default(''),
  },
  'Player',
)

/** A recording running in a room: everyone there sees the recording notice. */
export const Recording = schema(
  {
    room: t.string(),
    by: t.string(),
  },
  'Recording',
)

export const OfficeState = schema(
  {
    /** Keyed by Colyseus session id. */
    players: t.map(Player),
    /** Keyed by recording id. */
    recordings: t.map(Recording),
  },
  'OfficeState',
)

export type PlayerType = InstanceType<typeof Player>
export type OfficeStateType = InstanceType<typeof OfficeState>
