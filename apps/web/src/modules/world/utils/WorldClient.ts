import { Client, type Room } from '@colyseus/sdk'
import { correctionSchema, playerSchema, recordingSchema } from '../schema/world.schema'
import type { Tile, WorldPlayer, WorldRecording, WorldSnapshot } from '../types/world.types'
import { findPath } from './pathfinding'
import { isWalkable, parseWorldMap, roomAt } from './worldMap'

/** Walking pace: one tile per this many ms (the server refuses faster than 90 ms). */
export const STEP_MS = 130
const RETRY_MS = 5_000
/** Close code the server uses when the same person opens the office elsewhere. */
const REPLACED = 4000

/** The synced room state as it arrives (validated per entry). */
interface WireState {
  players: Map<string, unknown>
  recordings?: Map<string, unknown>
}

export interface WorldClientOptions {
  url: string
  organizationId: string
  role: string
  /** A fresh world token from the API for every (re)connection. */
  getToken: () => Promise<string>
}

/**
 * Connection to the authoritative world server (apps/world, Colyseus).
 *
 * Your own avatar moves at once (prediction) and each step is sent with a sequence number; the
 * server answers a refused step with a `correction` and the avatar snaps back. Everyone else is
 * shown where the server says. Retries while the server can't be reached.
 */
export class WorldClient {
  private readonly options: WorldClientOptions
  private room: Room | null = null
  private snapshot: WorldSnapshot = {
    status: 'connecting',
    map: null,
    players: [],
    selfId: null,
    self: null,
    selfRoom: null,
    recordings: [],
  }
  private readonly listeners = new Set<() => void>()
  private disposed = false
  private retryTimer: ReturnType<typeof setTimeout> | null = null
  private walkTimer: ReturnType<typeof setInterval> | null = null
  private path: Tile[] = []
  private seq = 0
  private lastStepAt = 0

  constructor(options: WorldClientOptions) {
    this.options = options
  }

  getSnapshot = (): WorldSnapshot => this.snapshot

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  /** Start (or restart) the connection. Safe to call again after disconnect(). */
  async connect(): Promise<void> {
    this.disposed = false
    this.update({ status: 'connecting' })
    try {
      const token = await this.options.getToken()
      const room = await new Client(this.options.url).joinOrCreate('office', {
        organizationId: this.options.organizationId,
        token,
      })
      if (this.disposed) {
        void room.leave()
        return
      }
      this.room = room
      this.update({ status: 'connected', selfId: room.sessionId })

      room.onMessage('map', (json: unknown) => this.update({ map: parseWorldMap(json) }))
      room.onMessage('correction', (payload: unknown) => {
        const correction = correctionSchema.safeParse(payload)
        if (!correction.success) return
        this.path = []
        this.update({ self: { x: correction.data.x, y: correction.data.y } })
      })
      room.onStateChange((state: WireState) => this.syncPlayers(state))
      room.onLeave((code) => {
        this.room = null
        this.stopWalking()
        if (this.disposed) return
        if (code === REPLACED) {
          this.update({ status: 'replaced', players: [] })
          return
        }
        this.retry()
      })
    } catch {
      this.retry()
    }
  }

  /** One step with the keyboard (WASD / arrows). Returns false when blocked or too soon. */
  step(dx: number, dy: number): boolean {
    this.path = []
    return this.stepTo(dx, dy)
  }

  /** Click-to-move: walk the shortest allowed path to the tile. */
  goTo(target: Tile): void {
    const { map, self } = this.snapshot
    if (!map || !self) return
    this.path = findPath(map, this.options.role, self, target)
    if (this.path.length && !this.walkTimer) {
      this.walkTimer = setInterval(() => this.walkNext(), STEP_MS)
      this.walkNext()
    }
  }

  /** Leave the office; connect() may start again (React may mount twice in development). */
  disconnect(): void {
    this.disposed = true
    this.stopWalking()
    if (this.retryTimer) clearTimeout(this.retryTimer)
    void this.room?.leave()
    this.room = null
  }

  private walkNext(): void {
    const next = this.path[0]
    const self = this.snapshot.self
    if (!next || !self) {
      this.stopWalking()
      return
    }
    if (this.stepTo(next.x - self.x, next.y - self.y)) this.path.shift()
  }

  private stepTo(dx: number, dy: number): boolean {
    const { map, self } = this.snapshot
    const room = this.room
    if (!room || !map || !self || Math.abs(dx) + Math.abs(dy) !== 1) return false
    const now = Date.now()
    if (now - this.lastStepAt < STEP_MS) return false
    const target = { x: self.x + dx, y: self.y + dy }
    if (!isWalkable(map, target, this.options.role)) return false
    this.lastStepAt = now
    this.seq += 1
    room.send('step', { ...target, seq: this.seq })
    this.update({ self: target })
    return true
  }

  private stopWalking(): void {
    if (this.walkTimer) clearInterval(this.walkTimer)
    this.walkTimer = null
    this.path = []
  }

  private syncPlayers(state: WireState): void {
    const players: WorldPlayer[] = []
    state.players.forEach((value, id) => {
      const parsed = playerSchema.safeParse(value)
      if (parsed.success) players.push({ id, ...parsed.data })
    })
    const recordings: WorldRecording[] = []
    state.recordings?.forEach((value, id) => {
      const parsed = recordingSchema.safeParse(value)
      if (parsed.success) recordings.push({ id, ...parsed.data })
    })
    const server = players.find((p) => p.id === this.snapshot.selfId)
    // Adopt the server position when we are not mid-move (first sync, or after a long pause).
    const idle = !this.walkTimer && Date.now() - this.lastStepAt > 1_000
    const self =
      server && (!this.snapshot.self || idle) ? { x: server.x, y: server.y } : this.snapshot.self
    this.update({ players, self, recordings })
  }

  private retry(): void {
    if (this.disposed) return
    this.update({ status: 'offline', players: [] })
    if (this.retryTimer) clearTimeout(this.retryTimer)
    this.retryTimer = setTimeout(() => void this.connect(), RETRY_MS)
  }

  private update(patch: Partial<WorldSnapshot>): void {
    const next = { ...this.snapshot, ...patch }
    // Doorways belong to no room: keep the last room you were in.
    if (next.map && next.self) next.selfRoom = roomAt(next.map, next.self)?.name ?? next.selfRoom
    this.snapshot = next
    this.listeners.forEach((listener) => listener())
  }
}
