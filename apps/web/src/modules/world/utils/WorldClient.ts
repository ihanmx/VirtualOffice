import {
  backendPlayerSchema,
  moveSchema,
  welcomeSchema,
  backendMapSchema,
  backendRoomSchema,
  type BackendPlayer,
} from '../schema/world.schema'
import type { RoomProblem, Tile, WorldMap, WorldPlayer, WorldSnapshot } from '../types/world.types'
import { findPath, findPathToRoom } from './pathfinding'
import { isWalkable, mayEnter, parseWorldMap, roomAt } from './worldMap'

/** Walking pace: one tile per this many ms (the server sends positions up to 10 times a second). */
export const STEP_MS = 130
const RETRY_MS = 5_000
/** Walks to try into the room you asked for (the server may refuse a step on the way). */
const ROOM_RETRIES = 5
/** Close code when the same person opens the office in another tab. */
const REPLACED = 4001

const DIRECTIONS: Record<string, 'up' | 'down' | 'left' | 'right'> = {
  '0,-1': 'up',
  '0,1': 'down',
  '-1,0': 'left',
  '1,0': 'right',
}

export interface WorldConnection {
  /** WebSocket URL of the world server. */
  url: string
  /** Single-use token, valid 120 s. */
  token: string
}

export interface WorldClientOptions {
  workspaceId: string
  role: string
  /** A fresh URL + token from the API for every (re)connection. */
  getConnection: () => Promise<WorldConnection>
}

/**
 * Connection to the backend world server (plain WebSocket, JSON messages with a `t` type;
 * docs/api/backend/06-API-GUIDE.md). Your own avatar moves at once (prediction) and each step is
 * sent as a direction; the server answers a refused step with `correct` and the avatar snaps back.
 * Everyone else is shown where the server says. Retries while the server can't be reached.
 */
export class WorldClient {
  private readonly options: WorldClientOptions
  private socket: WebSocket | null = null
  private snapshot: WorldSnapshot = {
    status: 'connecting',
    map: null,
    players: [],
    selfId: null,
    self: null,
    selfRoom: null,
    roomProblem: null,
  }
  private readonly listeners = new Set<() => void>()
  private disposed = false
  private retryTimer: ReturnType<typeof setTimeout> | null = null
  private walkTimer: ReturnType<typeof setInterval> | null = null
  private path: Tile[] = []
  private lastStepAt = 0
  /** The room to walk to, until you arrive or walk somewhere yourself. */
  private targetRoom: string | null = null
  private roomRetries = 0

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
      const { url, token } = await this.options.getConnection()
      if (this.disposed) return
      const separator = url.includes('?') ? '&' : '?'
      const socket = new WebSocket(
        `${url}${separator}ws=${encodeURIComponent(this.options.workspaceId)}`,
      )
      this.socket = socket
      // The server expects the token as the first message, within 5 seconds.
      socket.onopen = () => socket.send(JSON.stringify({ t: 'auth', token }))
      socket.onmessage = (event) => this.onMessage(event.data)
      socket.onclose = (event) => {
        if (this.socket !== socket) return
        this.socket = null
        this.stopWalking()
        if (this.disposed) return
        if (event.code === REPLACED) {
          this.update({ status: 'replaced', players: [] })
          return
        }
        // 4401 (token), 4403, 4404, network: get a new token and try again.
        this.retry()
      }
    } catch {
      this.retry()
    }
  }

  /** One step with the keyboard (WASD / arrows). Returns false when blocked or too soon. */
  step(dx: number, dy: number): boolean {
    this.targetRoom = null
    this.path = []
    return this.stepTo(dx, dy)
  }

  /** Click-to-move: walk the shortest allowed path to the tile. */
  goTo(target: Tile): void {
    const { map, self } = this.snapshot
    if (!map || !self) return
    this.targetRoom = null
    this.walk(findPath(map, this.options.role, self, target))
  }

  /** Walk to a room, now or once connected; `roomProblem` says why when that is not possible. */
  goToRoom(roomId: string): void {
    this.targetRoom = roomId
    this.roomRetries = ROOM_RETRIES
    this.walkToTargetRoom()
  }

  /** Set your status: available, busy, away or break (break only if the organization allows it). */
  setStatus(status: 'available' | 'busy' | 'away' | 'break'): void {
    this.send({ t: 'status', status })
  }

  /** Leave the office; connect() may start again (React may mount twice in development). */
  disconnect(): void {
    this.disposed = true
    this.stopWalking()
    if (this.retryTimer) clearTimeout(this.retryTimer)
    const socket = this.socket
    this.socket = null
    socket?.close()
  }

  private onMessage(raw: unknown): void {
    let message: { t?: string } & Record<string, unknown>
    try {
      message = JSON.parse(String(raw))
    } catch {
      return
    }
    switch (message.t) {
      case 'welcome':
        return this.onWelcome(message)
      case 'layout':
        return this.onLayout(message)
      case 'join': {
        const player = backendPlayerSchema.safeParse(message.player)
        if (player.success) this.upsertPlayers([player.data])
        return
      }
      case 'leave': {
        const id = String(message.id ?? '')
        this.update({ players: this.snapshot.players.filter((p) => p.id !== id) })
        return
      }
      case 'state':
        return this.onState(message.moves)
      case 'status': {
        // Status is not drawn yet; nothing else to update.
        return
      }
      case 'correct': {
        const x = Number(message.x)
        const y = Number(message.y)
        if (!Number.isInteger(x) || !Number.isInteger(y)) return
        this.path = []
        this.update({ self: { x, y } })
        return
      }
    }
  }

  private onWelcome(message: unknown): void {
    const welcome = welcomeSchema.safeParse(message)
    if (!welcome.success) return
    const map = parseWorldMap(welcome.data.map, welcome.data.rooms)
    const players = welcome.data.players.map((p) => toPlayer(p, map))
    const me = players.find((p) => p.id === welcome.data.self)
    this.update({
      status: 'connected',
      map,
      players,
      selfId: welcome.data.self,
      self: me ? { x: me.x, y: me.y } : (welcome.data.map.spawn ?? null),
    })
    this.walkToTargetRoom()
  }

  /** An admin changed the map or rooms: redraw (or reconnect for a fresh welcome). */
  private onLayout(message: Record<string, unknown>): void {
    const map = backendMapSchema.safeParse(message.map)
    const rooms = backendRoomSchema.array().safeParse(message.rooms)
    if (map.success && rooms.success) {
      const parsed = parseWorldMap(map.data, rooms.data)
      this.update({
        map: parsed,
        players: this.snapshot.players.map((p) => ({ ...p, room: roomAt(parsed, p)?.id ?? '' })),
      })
      this.walkToTargetRoom()
      return
    }
    this.socket?.close()
  }

  private onState(moves: unknown): void {
    const parsed = moveSchema.array().safeParse(moves)
    if (!parsed.success || !this.snapshot.map) return
    const map = this.snapshot.map
    const byId = new Map(parsed.data.map((move) => [move.id, move]))
    const players = this.snapshot.players.map((player) => {
      const move = byId.get(player.id)
      if (!move) return player
      const tile = { x: move.x, y: move.y }
      return { ...player, ...tile, dir: move.dir ?? player.dir, room: roomAt(map, tile)?.id ?? '' }
    })
    const server = byId.get(this.snapshot.selfId ?? '')
    // Adopt the server position when we are not mid-move.
    const idle = !this.walkTimer && Date.now() - this.lastStepAt > 1_000
    const self = server && idle ? { x: server.x, y: server.y } : this.snapshot.self
    this.update({ players, self })
  }

  private upsertPlayers(incoming: BackendPlayer[]): void {
    const map = this.snapshot.map
    if (!map) return
    const next = new Map(this.snapshot.players.map((p) => [p.id, p]))
    for (const player of incoming) next.set(player.id, toPlayer(player, map))
    this.update({ players: [...next.values()] })
  }

  private walkToTargetRoom(): void {
    const { map, self, players, selfId } = this.snapshot
    if (!this.targetRoom || !map || !self) return
    const room = map.rooms.find((item) => item.id === this.targetRoom)
    if (!room) return this.giveUpRoom('missing')
    if (!mayEnter(map, room, this.options.role)) return this.giveUpRoom('locked')
    if (this.snapshot.roomProblem) this.update({ roomProblem: null })
    if (roomAt(map, self)?.id === room.id) {
      this.targetRoom = null
      return
    }
    const others = players.filter((player) => player.id !== selfId)
    const path = findPathToRoom(map, this.options.role, self, room, others)
    if (!path.length || this.roomRetries-- <= 0) return this.giveUpRoom('unreachable')
    this.walk(path)
  }

  private giveUpRoom(roomProblem: RoomProblem): void {
    this.targetRoom = null
    this.update({ roomProblem })
  }

  private walk(path: Tile[]): void {
    this.path = path
    if (path.length && !this.walkTimer) {
      this.walkTimer = setInterval(() => this.walkNext(), STEP_MS)
      this.walkNext()
    }
  }

  private walkNext(): void {
    const next = this.path[0]
    const self = this.snapshot.self
    if (!next || !self) {
      this.stopWalking()
      // Arrived, or the server refused a step: then look for another way.
      this.walkToTargetRoom()
      return
    }
    if (this.stepTo(next.x - self.x, next.y - self.y)) this.path.shift()
  }

  private stepTo(dx: number, dy: number): boolean {
    const { map, self } = this.snapshot
    const dir = DIRECTIONS[`${dx},${dy}`]
    if (!this.socket || !map || !self || !dir) return false
    const now = Date.now()
    if (now - this.lastStepAt < STEP_MS) return false
    const target = { x: self.x + dx, y: self.y + dy }
    if (!isWalkable(map, target, this.options.role)) return false
    this.lastStepAt = now
    this.send({ t: 'move', dir })
    this.update({ self: target })
    return true
  }

  private send(message: Record<string, unknown>): void {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify(message))
  }

  private stopWalking(): void {
    if (this.walkTimer) clearInterval(this.walkTimer)
    this.walkTimer = null
    this.path = []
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

function toPlayer(player: BackendPlayer, map: WorldMap): WorldPlayer {
  return {
    id: player.id,
    userId: player.id,
    name: player.name,
    role: player.role,
    color: player.avatar?.color ?? undefined,
    x: player.x,
    y: player.y,
    dir: player.dir,
    room: roomAt(map, player)?.id ?? '',
  }
}
