import { Room, validate, type Client } from '@colyseus/core'
import { z } from 'zod'
import { verifyWorldToken, type WorldIdentity } from '../auth/worldToken.ts'
import { config } from '../config.ts'
import { roomAt, type OfficeMap } from '../map/officeMap.ts'
import { checkStep, freeTileNear } from '../movement.ts'
import { OfficeState, Player, type OfficeStateType } from './OfficeState.ts'

interface JoinOptions {
  token?: string
  organizationId?: string
}

/** map comes from server.define(); organizationId from the first member's join options. */
interface CreateOptions {
  organizationId?: string
  map: OfficeMap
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
 * One virtual office per organization (`filterBy: ['organizationId']`). The server owns every
 * position: clients ask to step to a neighbour tile; illegal steps are refused with a correction
 * (SRS §7 "authoritative server validation", §13.4). Presence = who is in this room.
 */
export class OfficeRoom extends Room<{ state: OfficeStateType }> {
  maxClients = 200
  private map!: OfficeMap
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
          role: player.role as WorldIdentity['role'],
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
    this.map = options.map
    this.setState(new OfficeState())
    this.setMetadata({ organizationId: options.organizationId })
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
    const taken = (x: number, y: number) =>
      [...this.state.players.values()].some((p) => p.x === x && p.y === y)
    const tile = freeTileNear(this.map, this.map.spawn, taken)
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
}
