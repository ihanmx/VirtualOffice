import { Room, validate, type Client } from '@colyseus/core'
import { z } from 'zod'
import { verifyWorldToken, type WorldIdentity } from '../auth/worldToken.ts'
import { config } from '../config.ts'
import { isBlocked, mayEnter, roomAt, type OfficeMap, type Role } from '../map/officeMap.ts'
import { checkStep, freeTileNear } from '../movement.ts'
import type { OfficeStore } from '../offices/officeStore.ts'
import type { RecordingRegistry } from '../recordings/recordingRegistry.ts'
import {
  OfficeState,
  Player,
  Recording,
  type OfficeStateType,
  type PlayerType,
} from './OfficeState.ts'

interface JoinOptions {
  token?: string
  organizationId?: string
}

/** `store` comes from server.define(); `organizationId` from the first member's join options. */
interface CreateOptions {
  organizationId?: string
  store: OfficeStore
  recordings: RecordingRegistry
}

const stepMessage = z.object({
  x: z.number().int(),
  y: z.number().int(),
  /** Client counter, echoed in corrections so the client knows which prediction failed. */
  seq: z.number().int().nonnegative(),
})

const directionOf = (dx: number, dy: number) =>
  dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up'

/**
 * One virtual office per organization (`filterBy: ['organizationId']`), built from that
 * organization's layout template and rooms. The server owns every position: clients ask to step to
 * a neighbour tile; illegal steps are refused with a correction (SRS §7, §13.4).
 * When an admin saves the office, the new map is sent to everyone at once.
 */
export class OfficeRoom extends Room<{ state: OfficeStateType }> {
  maxClients = 200
  private map!: OfficeMap
  private organizationId = ''
  private stopWatching: (() => void) | null = null
  private stopWatchingRecordings: (() => void) | null = null
  /** Per session: when the last accepted step happened (rate limit). */
  private lastStepAt = new Map<string, number>()

  messages = {
    step: validate(stepMessage, (client: Client, step) => {
      const player = this.state.players.get(client.sessionId)
      if (!player) return
      const now = Date.now()
      const rejection = checkStep(
        this.map,
        {
          x: player.x,
          y: player.y,
          role: player.role as Role,
          lastStepAt: this.lastStepAt.get(client.sessionId) ?? 0,
        },
        step,
        now,
      )
      if (rejection) {
        client.send('correction', { x: player.x, y: player.y, seq: step.seq, reason: rejection })
        return
      }
      player.dir = directionOf(step.x - player.x, step.y - player.y)
      player.x = step.x
      player.y = step.y
      player.room = roomAt(this.map, step.x, step.y)?.id ?? ''
      this.lastStepAt.set(client.sessionId, now)
    }),
  }

  onCreate(options: CreateOptions) {
    this.organizationId = options.organizationId ?? ''
    this.map = options.store.map(this.organizationId)
    this.setState(new OfficeState())
    this.setMetadata({ organizationId: this.organizationId })
    this.stopWatching = options.store.onChange((organizationId) => {
      if (organizationId === this.organizationId) this.applyMap(options.store.map(organizationId))
    })
    const syncRecordings = () => {
      const active = options.recordings.list(this.organizationId)
      this.state.recordings.forEach((_recording, id) => {
        if (!active.some((recording) => recording.id === id)) this.state.recordings.delete(id)
      })
      for (const { id, room, by } of active) {
        if (!this.state.recordings.has(id))
          this.state.recordings.set(id, new Recording({ room, by }))
      }
    }
    syncRecordings()
    this.stopWatchingRecordings = options.recordings.onChange((organizationId) => {
      if (organizationId === this.organizationId) syncRecordings()
    })
  }

  async onAuth(_client: Client, options: JoinOptions): Promise<WorldIdentity> {
    if (!options.token) throw new Error('A world token is required')
    const identity = await verifyWorldToken(options.token, config.jwtSecret, config.jwtIssuer)
    // The token is for one organization only (SRS §11 tenant isolation).
    if (identity.org !== options.organizationId)
      throw new Error('Token is for another organization')
    return identity
  }

  onJoin(client: Client, _options: JoinOptions, identity: WorldIdentity) {
    // One avatar per person: a second tab takes over from the first.
    for (const [sessionId, other] of this.state.players) {
      if (other.userId === identity.sub) {
        this.clients.getById(sessionId)?.leave(4000, 'Opened in another tab')
      }
    }
    const tile = this.spawnTile(identity.role)
    this.state.players.set(
      client.sessionId,
      new Player({
        userId: identity.sub,
        name: identity.name,
        role: identity.role,
        x: tile.x,
        y: tile.y,
        room: roomAt(this.map, tile.x, tile.y)?.id ?? '',
      }),
    )
    // Clients draw the same map the server enforces.
    client.send('map', this.map.tiled)
  }

  onLeave(client: Client) {
    this.state.players.delete(client.sessionId)
    this.lastStepAt.delete(client.sessionId)
  }

  onDispose() {
    this.stopWatching?.()
    this.stopWatchingRecordings?.()
  }

  /** The admin changed the office: send the new map; move anyone now in a wall or a closed room. */
  private applyMap(map: OfficeMap) {
    this.map = map
    this.broadcast('map', map.tiled)
    this.state.players.forEach((player: PlayerType) => {
      const room = roomAt(map, player.x, player.y)
      if (isBlocked(map, player.x, player.y) || !mayEnter(room, player.role as Role)) {
        const tile = this.spawnTile(player.role as Role)
        player.x = tile.x
        player.y = tile.y
      }
      player.room = roomAt(map, player.x, player.y)?.id ?? ''
    })
  }

  private spawnTile(role: Role) {
    const taken = (x: number, y: number) =>
      [...this.state.players.values()].some((p) => p.x === x && p.y === y) ||
      !mayEnter(roomAt(this.map, x, y), role)
    return freeTileNear(this.map, this.map.spawn, taken)
  }
}
