import { Viewport } from 'pixi-viewport'
import { Application, Container, Graphics, Text } from 'pixi.js'
import type { Tile, WorldMap, WorldPlayer } from '../types/world.types'

/** Canvas colours (Pixi needs numbers, not CSS variables). Placeholder art until a tileset. */
const COLORS = {
  background: 0x141a33,
  floor: 0xeef0f7,
  wall: 0x2b3150,
  label: 0xffffff,
  self: 0xffffff,
} as const

const AVATAR_COLORS = [0x7c5cff, 0x2f80ed, 0x17a2b8, 0xf2994a, 0xe05fb0, 0x27ae60, 0xeb5757]

const colorFor = (id: string) =>
  AVATAR_COLORS[[...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % AVATAR_COLORS.length]!

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

interface Avatar {
  view: Container
  target: Tile
}

/**
 * Draws the office with PixiJS: the map, room names, one avatar per person; a camera you can
 * drag and zoom (pixi-viewport). Avatars glide to the tile the server (or your prediction) says.
 */
export class OfficeRenderer {
  private readonly app: Application
  private readonly viewport: Viewport
  private readonly mapLayer = new Container()
  private readonly avatarLayer = new Container()
  private readonly avatars = new Map<string, Avatar>()
  private tileSize = 32
  private selfId: string | null = null
  private centered = false

  private constructor(app: Application, viewport: Viewport) {
    this.app = app
    this.viewport = viewport
    viewport.addChild(this.mapLayer, this.avatarLayer)
    app.ticker.add((ticker) => this.animate(ticker.deltaMS))
  }

  static async create(host: HTMLElement, onTileClick: (tile: Tile) => void) {
    const app = new Application()
    await app.init({
      resizeTo: host,
      background: COLORS.background,
      antialias: true,
      autoDensity: true,
      resolution: window.devicePixelRatio || 1,
    })
    host.appendChild(app.canvas)
    const viewport = new Viewport({
      screenWidth: host.clientWidth,
      screenHeight: host.clientHeight,
      events: app.renderer.events,
    })
    viewport.drag().pinch().wheel().decelerate().clampZoom({ minScale: 0.5, maxScale: 2.5 })
    app.stage.addChild(viewport)
    app.renderer.on('resize', (width: number, height: number) => viewport.resize(width, height))

    const renderer = new OfficeRenderer(app, viewport)
    viewport.on('clicked', (event) =>
      onTileClick({
        x: Math.floor(event.world.x / renderer.tileSize),
        y: Math.floor(event.world.y / renderer.tileSize),
      }),
    )
    return renderer
  }

  setMap(map: WorldMap): void {
    const T = (this.tileSize = map.tileSize)
    this.mapLayer.removeChildren().forEach((child) => child.destroy())
    const ground = new Graphics().rect(0, 0, map.width * T, map.height * T).fill(COLORS.floor)
    for (const room of map.rooms) {
      ground
        .rect(room.x * T, room.y * T, room.w * T, room.h * T)
        .fill({ color: room.color, alpha: 0.16 })
    }
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        if (map.blocked[y * map.width + x]) ground.rect(x * T, y * T, T, T).fill(COLORS.wall)
      }
    }
    this.mapLayer.addChild(ground)
    for (const room of map.rooms) {
      const label = new Text({
        text: room.access === 'restricted' ? `${room.name} · 🔒` : room.name,
        style: {
          fontFamily: 'Inter Variable, sans-serif',
          fontSize: 13,
          fontWeight: '600',
          fill: room.color,
        },
      })
      label.position.set(room.x * T + 6, room.y * T + 4)
      this.mapLayer.addChild(label)
    }
    this.viewport.worldWidth = map.width * T
    this.viewport.worldHeight = map.height * T
    this.viewport.clamp({ direction: 'all', underflow: 'center' })
  }

  /** Players from the server; your own avatar at your predicted tile. */
  setPlayers(players: WorldPlayer[], selfId: string | null, self: Tile | null): void {
    this.selfId = selfId
    const seen = new Set<string>()
    for (const player of players) {
      seen.add(player.id)
      const target = player.id === selfId && self ? self : { x: player.x, y: player.y }
      const existing = this.avatars.get(player.id)
      if (existing) {
        existing.target = target
        continue
      }
      const view = this.drawAvatar(player, player.id === selfId)
      view.position.set(this.centerOf(target.x), this.centerOf(target.y))
      this.avatarLayer.addChild(view)
      this.avatars.set(player.id, { view, target })
    }
    for (const [id, avatar] of this.avatars) {
      if (seen.has(id)) continue
      avatar.view.destroy({ children: true })
      this.avatars.delete(id)
    }
    if (!this.centered && selfId && this.avatars.has(selfId)) {
      this.centered = true
      this.resetView()
    }
  }

  /** Zoom 1 and centre on your avatar ("Reset view"). */
  resetView(): void {
    this.viewport.setZoom(1, true)
    const self = this.selfId ? this.avatars.get(this.selfId) : undefined
    if (self) this.viewport.moveCenter(self.view.x, self.view.y)
  }

  destroy(): void {
    this.app.destroy(true, { children: true })
  }

  private centerOf(tile: number) {
    return tile * this.tileSize + this.tileSize / 2
  }

  private drawAvatar(player: WorldPlayer, isSelf: boolean): Container {
    const view = new Container()
    const body = new Graphics().circle(0, 0, 12).fill(colorFor(player.userId))
    if (isSelf) body.stroke({ width: 3, color: COLORS.self })
    const letters = new Text({
      text: initials(player.name),
      style: {
        fontFamily: 'Inter Variable, sans-serif',
        fontSize: 10,
        fontWeight: '700',
        fill: COLORS.label,
      },
    })
    letters.anchor.set(0.5)
    const name = new Text({
      text: player.name,
      style: { fontFamily: 'Inter Variable, sans-serif', fontSize: 11, fill: COLORS.wall },
    })
    name.anchor.set(0.5, 0)
    name.position.set(0, 15)
    view.addChild(body, letters, name)
    view.label = player.name
    return view
  }

  /** Glide each avatar toward its tile (~2 tiles per STEP at most, no overshoot). */
  private animate(deltaMs: number): void {
    const speed = (this.tileSize / 110) * deltaMs
    for (const { view, target } of this.avatars.values()) {
      const tx = this.centerOf(target.x)
      const ty = this.centerOf(target.y)
      const dx = tx - view.x
      const dy = ty - view.y
      const distance = Math.hypot(dx, dy)
      if (distance > this.tileSize * 3)
        view.position.set(tx, ty) // teleport / correction
      else if (distance <= speed) view.position.set(tx, ty)
      else view.position.set(view.x + (dx / distance) * speed, view.y + (dy / distance) * speed)
    }
  }
}
