import { Viewport } from 'pixi-viewport'
import { Application, Container, Graphics, Text, type TextStyleOptions } from 'pixi.js'
import type { Rect, Tile, WorldFurniture, WorldMap, WorldPlayer } from '../types/world.types'

/** Canvas colours (Pixi needs numbers, not CSS variables). */
const COLORS = {
  background: 0x141a33,
  floorA: 0xf5f6fb,
  floorB: 0xeef0f7,
  grid: 0xdde1ee,
  wall: 0x2b3150,
  wallTop: 0x3d4570,
  shadow: 0x141a33,
  white: 0xffffff,
  ink: 0x1d2340,
  wood: 0xc99a6b,
  woodDark: 0xa8784e,
  fabric: 0x6d7fd6,
  fabricDark: 0x5465b8,
  leaf: 0x3fae6a,
  leafDark: 0x2c8a52,
  pot: 0xd27d55,
  screen: 0x2b3150,
} as const

const AVATAR_COLORS = [0x7c5cff, 0x2f80ed, 0x17a2b8, 0xf2994a, 0xe05fb0, 0x27ae60, 0xeb5757]
const FONT = 'Inter Variable, sans-serif'
const MIN_ZOOM = 0.5
const MAX_ZOOM = 2.5
/** Text stays sharp when zoomed in. */
const TEXT_RESOLUTION = 3

const colorFor = (id: string) =>
  AVATAR_COLORS[[...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % AVATAR_COLORS.length]!

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

const text = (value: string, style: TextStyleOptions) =>
  new Text({ text: value, style: { fontFamily: FONT, ...style }, resolution: TEXT_RESOLUTION })

interface Avatar {
  view: Container
  target: Tile
}

/**
 * Draws the office with PixiJS: tiled floor, tinted rooms with name tags, walls, furniture by kind,
 * and one avatar per person; a camera you can drag and zoom (pixi-viewport). Avatars glide to the
 * tile the server (or your prediction) says; nearer the bottom draws on top.
 */
export class OfficeRenderer {
  private readonly app: Application
  private readonly viewport: Viewport
  private readonly mapLayer = new Container()
  private readonly avatarLayer = new Container({ sortableChildren: true })
  private readonly labelLayer = new Container()
  private readonly avatars = new Map<string, Avatar>()
  private selfRing: Graphics | null = null
  private pulse = 0
  private tileSize = 32
  private selfId: string | null = null
  private centered = false
  private resizeObserver: ResizeObserver | null = null

  private constructor(app: Application, viewport: Viewport) {
    this.app = app
    this.viewport = viewport
    viewport.addChild(this.mapLayer, this.avatarLayer, this.labelLayer)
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
    viewport
      .drag()
      .pinch()
      .wheel()
      .decelerate()
      .clampZoom({ minScale: MIN_ZOOM, maxScale: MAX_ZOOM })
    app.stage.addChild(viewport)
    app.renderer.on('resize', (width: number, height: number) => viewport.resize(width, height))

    const renderer = new OfficeRenderer(app, viewport)
    // Follow the box, not only the window (full screen, layout changes).
    renderer.resizeObserver = new ResizeObserver(() => app.resize())
    renderer.resizeObserver.observe(host)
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
    for (const layer of [this.mapLayer, this.labelLayer])
      layer.removeChildren().forEach((child) => child.destroy({ children: true }))

    // Floor: plain and calm, with a faint tile grid; then rooms tinted in their colour.
    const floor = new Graphics().rect(0, 0, map.width * T, map.height * T).fill(COLORS.floorA)
    for (let x = 0; x <= map.width; x++) floor.moveTo(x * T, 0).lineTo(x * T, map.height * T)
    for (let y = 0; y <= map.height; y++) floor.moveTo(0, y * T).lineTo(map.width * T, y * T)
    floor.stroke({ width: 1, color: COLORS.grid, alpha: 0.35 })
    for (const room of map.rooms) {
      floor
        .roundRect(room.x * T + 2, room.y * T + 2, room.w * T - 4, room.h * T - 4, 10)
        .fill({ color: room.color, alpha: 0.1 })
        .stroke({ width: 2, color: room.color, alpha: 0.35 })
    }
    this.mapLayer.addChild(floor)

    // Rugs lie under everything else.
    const rugs = new Graphics()
    map.furniture.filter((item) => item.kind === 'rug').forEach((item) => this.drawRug(rugs, item))
    this.mapLayer.addChild(rugs)

    // Soft shadows under walls and solid pieces only (chairs and rugs sit flat).
    const shadows = new Graphics()
    const solids = [...map.walls, ...map.furniture.filter((item) => item.solid)]
    for (const { x, y, w, h } of solids)
      shadows.roundRect(x * T + 2, y * T + 5, w * T - 2, h * T - 2, 6)
    shadows.fill({ color: COLORS.shadow, alpha: 0.12 })
    this.mapLayer.addChild(shadows)

    // Chairs first, tucked under the edge of their desk or table, which is drawn over them.
    const furniture = new Graphics()
    const pieces = map.furniture.filter((item) => item.kind !== 'rug')
    pieces
      .filter((item) => item.kind === 'chair')
      .forEach((item) => this.drawChair(furniture, item, map.furniture))
    pieces
      .filter((item) => item.kind !== 'chair')
      .forEach((item) => this.drawFurniture(furniture, item))
    this.mapLayer.addChild(furniture)

    const walls = new Graphics()
    for (const wall of map.walls) this.drawWall(walls, wall)
    this.mapLayer.addChild(walls)

    for (const room of map.rooms) this.labelLayer.addChild(this.roomTag(room.name, room))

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
      if (id === this.selfId) this.selfRing = null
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

  /** Zoom buttons: zoom in (> 1) or out (< 1) around the centre of the view. */
  zoomBy(factor: number): void {
    const scale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, this.viewport.scale.x * factor))
    this.viewport.animate({ scale, time: 200, ease: 'easeOutQuad' })
  }

  destroy(): void {
    this.resizeObserver?.disconnect()
    this.app.destroy(true, { children: true })
  }

  private centerOf(tile: number) {
    return tile * this.tileSize + this.tileSize / 2
  }

  /** Room name on a pill in the room's colour; 🔒 for private rooms. */
  private roomTag(name: string, room: WorldMap['rooms'][number]): Container {
    const T = this.tileSize
    const tag = new Container()
    const label = text(room.access === 'private' ? `🔒 ${name}` : name, {
      fontSize: 11,
      fontWeight: '700',
      fill: COLORS.white,
    })
    label.position.set(8, 4)
    const pill = new Graphics()
      .roundRect(0, 0, label.width + 16, label.height + 8, 8)
      .fill({ color: room.color, alpha: 0.92 })
    tag.addChild(pill, label)
    tag.position.set(room.x * T + 8, room.y * T + 8)
    return tag
  }

  private drawWall(g: Graphics, { x, y, w, h }: Rect): void {
    const T = this.tileSize
    g.roundRect(x * T, y * T, w * T, h * T, 4).fill(COLORS.wall)
    // A lighter top edge gives the wall some height.
    g.roundRect(x * T + 2, y * T + 2, w * T - 4, Math.min(h * T, T) / 3, 3).fill(COLORS.wallTop)
  }

  private drawRug(g: Graphics, { x, y, w, h }: Rect): void {
    const T = this.tileSize
    g.roundRect(x * T + 3, y * T + 3, w * T - 6, h * T - 6, 10).fill({
      color: 0xe7c9a9,
      alpha: 0.85,
    })
    g.roundRect(x * T + 8, y * T + 8, w * T - 16, h * T - 16, 6).stroke({
      width: 2,
      color: 0xc98f62,
      alpha: 0.6,
    })
  }

  /**
   * A chair belongs to the desk or table it touches (above or below): it is pulled in under the
   * table's edge with its back away from it, and a desk's chair sits centred on the desk.
   */
  private drawChair(g: Graphics, chair: WorldFurniture, all: WorldFurniture[]): void {
    const T = this.tileSize
    const touches = (other: WorldFurniture, side: 'above' | 'below') =>
      other.solid &&
      other.kind !== 'chair' &&
      chair.x >= other.x &&
      chair.x < other.x + other.w &&
      (side === 'above' ? other.y + other.h === chair.y : other.y === chair.y + chair.h)
    const above = all.find((other) => touches(other, 'above'))
    const below = above ? undefined : all.find((other) => touches(other, 'below'))
    const table = above ?? below
    const cx = table?.kind === 'desk' ? (table.x + table.w / 2) * T : chair.x * T + T / 2
    // Pull the seat 8 px toward its table so it tucks in under the edge.
    const cy = chair.y * T + T / 2 + (above ? -8 : below ? 8 : 0)
    g.roundRect(cx - 9, cy - 8, 18, 16, 5).fill(COLORS.fabric)
    const backY = above ? cy + 5 : cy - 10
    g.roundRect(cx - 10, backY, 20, 5, 3).fill(COLORS.fabricDark)
  }

  /** One piece of furniture, drawn by kind inside its tiles (with a small margin). */
  private drawFurniture(g: Graphics, item: WorldFurniture): void {
    const T = this.tileSize
    const px = item.x * T
    const py = item.y * T
    const pw = item.w * T
    const ph = item.h * T
    const cx = px + pw / 2
    const cy = py + ph / 2
    switch (item.kind) {
      case 'desk': {
        g.roundRect(px + 2, py + 4, pw - 4, ph - 8, 5).fill(COLORS.wood)
        g.roundRect(px + 2, py + ph - 9, pw - 4, 5, 3).fill(COLORS.woodDark)
        // Monitor and keyboard.
        g.roundRect(cx - 9, py + 6, 18, 9, 2).fill(COLORS.screen)
        g.roundRect(cx - 7, py + 17, 14, 4, 1).fill({ color: COLORS.white, alpha: 0.8 })
        return
      }
      case 'meeting_table':
      case 'coffee_table': {
        const inset = item.kind === 'coffee_table' ? 6 : 3
        g.roundRect(px + inset, py + inset, pw - inset * 2, ph - inset * 2, 12).fill(COLORS.wood)
        g.roundRect(px + inset + 4, py + inset + 4, pw - inset * 2 - 8, ph - inset * 2 - 8, 9).fill(
          { color: COLORS.white, alpha: 0.12 },
        )
        return
      }
      case 'armchair':
      case 'sofa': {
        g.roundRect(px + 3, py + 4, pw - 6, ph - 7, 9).fill(COLORS.fabric)
        g.roundRect(px + 3, py + 4, pw - 6, 8, 5).fill(COLORS.fabricDark)
        g.roundRect(px + 3, py + 4, 6, ph - 7, 4).fill(COLORS.fabricDark)
        g.roundRect(px + pw - 9, py + 4, 6, ph - 7, 4).fill(COLORS.fabricDark)
        return
      }
      case 'plant': {
        g.circle(cx, cy + 5, 8).fill(COLORS.pot)
        g.circle(cx - 5, cy - 3, 7).fill(COLORS.leafDark)
        g.circle(cx + 5, cy - 3, 7).fill(COLORS.leafDark)
        g.circle(cx, cy - 7, 8).fill(COLORS.leaf)
        g.circle(cx - 2, cy - 9, 3).fill({ color: COLORS.white, alpha: 0.25 })
        return
      }
      case 'whiteboard': {
        g.roundRect(px + 2, py + 6, pw - 4, ph - 10, 3)
          .fill(COLORS.white)
          .stroke({ width: 2, color: 0x9aa3c0 })
        g.moveTo(px + 8, py + 13).lineTo(px + pw / 2, py + 13)
        g.stroke({ width: 2, color: 0x2f80ed, alpha: 0.8 })
        g.moveTo(px + 8, py + 19).lineTo(px + pw - 14, py + 19)
        g.stroke({ width: 2, color: 0xeb5757, alpha: 0.7 })
        return
      }
      case 'bookshelf': {
        g.roundRect(px + 2, py + 3, pw - 4, ph - 6, 3).fill(0x8a5a3b)
        const books = [0xeb5757, 0x2f80ed, 0xf2c94c, 0x27ae60, 0x9b51e0, 0xf2994a]
        const count = Math.floor((pw - 10) / 6)
        for (let i = 0; i < count; i++)
          g.rect(px + 5 + i * 6, py + 7, 4, ph - 14).fill(books[i % books.length]!)
        return
      }
      case 'coffee_machine': {
        g.roundRect(px + 6, py + 4, pw - 12, ph - 8, 4).fill(0x3a3f55)
        g.roundRect(px + 10, py + 8, pw - 20, 6, 2).fill(0x5a6080)
        g.circle(cx, py + ph - 10, 3).fill(0xeb5757)
        return
      }
      default:
        g.roundRect(px + 3, py + 3, pw - 6, ph - 6, 6).fill(0x9aa3c0)
    }
  }

  private drawAvatar(player: WorldPlayer, isSelf: boolean): Container {
    const view = new Container()
    const color = player.color ?? colorFor(player.userId)
    const shadow = new Graphics().ellipse(0, 12, 11, 4).fill({ color: COLORS.shadow, alpha: 0.25 })
    if (isSelf) {
      this.selfRing = new Graphics().circle(0, 0, 16).stroke({ width: 3, color: 0x7c5cff })
      view.addChild(this.selfRing)
    }
    const body = new Graphics()
      .circle(0, 0, 13)
      .fill(color)
      .stroke({ width: isSelf ? 3 : 2, color: COLORS.white })
    const letters = text(initials(player.name), {
      fontSize: 10,
      fontWeight: '700',
      fill: COLORS.white,
    })
    letters.anchor.set(0.5)
    const name = text(player.name, { fontSize: 10, fontWeight: '600', fill: COLORS.white })
    name.anchor.set(0.5, 0)
    name.position.set(0, 20)
    const tag = new Graphics()
      .roundRect(-name.width / 2 - 6, 18, name.width + 12, name.height + 4, 7)
      .fill({ color: isSelf ? 0x7c5cff : COLORS.ink, alpha: 0.85 })
    view.addChild(shadow, body, letters, tag, name)
    view.label = player.name
    return view
  }

  /** Glide each avatar toward its tile (~2 tiles per STEP at most, no overshoot); pulse your ring. */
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
      view.zIndex = view.y
    }
    if (this.selfRing) {
      this.pulse = (this.pulse + deltaMs / 1400) % 1
      this.selfRing.scale.set(1 + this.pulse * 0.5)
      this.selfRing.alpha = 0.7 * (1 - this.pulse)
    }
  }
}
