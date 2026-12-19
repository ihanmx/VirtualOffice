/**
 * Builds maps/office.json — the placeholder office in Tiled's JSON map format, so it can later be
 * opened and redrawn in the Tiled editor (https://www.mapeditor.org). Run: npm run map
 *
 * Layers: `floor` (tiles), `walls` (tiles; any non-zero tile blocks movement), `rooms` (rectangles
 * with name / access / roles / color), `spawns` (points). Tile size 32 px.
 */
import { writeFileSync } from 'node:fs'

const W = 40
const H = 24
const TILE = 32
const FLOOR = 1
const WALL = 2

const walls = new Array<number>(W * H).fill(0)
const set = (x: number, y: number) => (walls[y * W + x] = WALL)
const clear = (x: number, y: number) => (walls[y * W + x] = 0)

// Outer walls.
for (let x = 0; x < W; x++) {
  set(x, 0)
  set(x, H - 1)
}
for (let y = 0; y < H; y++) {
  set(0, y)
  set(W - 1, y)
}

// Top row of rooms (y 1–8) closed by a wall at y = 9, with doors.
for (let x = 1; x < W - 1; x++) set(x, 9)
for (let y = 1; y <= 8; y++) {
  set(13, y)
  set(26, y)
}
for (const x of [6, 7, 19, 20, 32, 33]) clear(x, 9)

// Bottom row (y 16–22) closed by a wall at y = 15, with doors.
for (let x = 1; x < W - 1; x++) set(x, 15)
for (let y = 16; y <= 22; y++) set(16, y)
for (const x of [8, 9, 27, 28]) clear(x, 15)

// Furniture blocks in Studio A and Studio B (desks).
for (const [x0, y0] of [
  [3, 3],
  [8, 3],
  [16, 3],
  [21, 3],
]) {
  for (let x = x0!; x < x0! + 3; x++) {
    set(x, y0!)
    set(x, y0! + 2)
  }
}

interface RoomDef {
  name: string
  x: number
  y: number
  w: number
  h: number
  color: string
  access: 'public' | 'restricted'
  roles?: string
}

/** Tile rectangles (inside the walls). Restricted rooms list the roles allowed in. */
const rooms: RoomDef[] = [
  { name: 'Studio A', x: 1, y: 1, w: 12, h: 8, color: '#7c5cff', access: 'public' },
  { name: 'Studio B', x: 14, y: 1, w: 12, h: 8, color: '#2f80ed', access: 'public' },
  { name: 'Focus room', x: 27, y: 1, w: 12, h: 8, color: '#17a2b8', access: 'public' },
  { name: 'Lobby', x: 1, y: 10, w: 38, h: 5, color: '#9aa3b5', access: 'public' },
  { name: 'Lounge', x: 1, y: 16, w: 15, h: 7, color: '#f2994a', access: 'public' },
  {
    name: 'Mentor desks',
    x: 17,
    y: 16,
    w: 22,
    h: 7,
    color: '#e05fb0',
    access: 'restricted',
    roles: 'mentor,org_admin,super_admin',
  },
]

let objectId = 1
const prop = (name: string, value: string) => ({ name, type: 'string', value })

const map = {
  type: 'map',
  version: '1.10',
  tiledversion: '1.11.0',
  orientation: 'orthogonal',
  renderorder: 'right-down',
  infinite: false,
  width: W,
  height: H,
  tilewidth: TILE,
  tileheight: TILE,
  tilesets: [
    {
      firstgid: 1,
      name: 'placeholder',
      tilewidth: TILE,
      tileheight: TILE,
      tilecount: 2,
      columns: 2,
      // Placeholder art: the app draws coloured tiles; swap in a real tileset image in Tiled.
      image: 'placeholder.png',
      imagewidth: TILE * 2,
      imageheight: TILE,
      tiles: [
        { id: 0, properties: [prop('kind', 'floor')] },
        { id: 1, properties: [prop('kind', 'wall')] },
      ],
    },
  ],
  layers: [
    {
      id: 1,
      name: 'floor',
      type: 'tilelayer',
      width: W,
      height: H,
      x: 0,
      y: 0,
      opacity: 1,
      visible: true,
      data: new Array<number>(W * H).fill(FLOOR),
    },
    {
      id: 2,
      name: 'walls',
      type: 'tilelayer',
      width: W,
      height: H,
      x: 0,
      y: 0,
      opacity: 1,
      visible: true,
      data: walls,
    },
    {
      id: 3,
      name: 'rooms',
      type: 'objectgroup',
      opacity: 1,
      visible: true,
      x: 0,
      y: 0,
      objects: rooms.map((room) => ({
        id: objectId++,
        name: room.name,
        type: 'room',
        x: room.x * TILE,
        y: room.y * TILE,
        width: room.w * TILE,
        height: room.h * TILE,
        rotation: 0,
        visible: true,
        properties: [
          prop('access', room.access),
          prop('color', room.color),
          ...(room.roles ? [prop('roles', room.roles)] : []),
        ],
      })),
    },
    {
      id: 4,
      name: 'spawns',
      type: 'objectgroup',
      opacity: 1,
      visible: true,
      x: 0,
      y: 0,
      objects: [
        {
          id: objectId++,
          name: 'lobby',
          type: 'spawn',
          point: true,
          x: 20 * TILE,
          y: 12 * TILE,
          width: 0,
          height: 0,
          rotation: 0,
          visible: true,
        },
      ],
    },
  ],
  nextlayerid: 5,
  nextobjectid: objectId,
}

const out = new URL('../maps/office.json', import.meta.url)
writeFileSync(out, `${JSON.stringify(map)}\n`)
console.log(`Wrote ${out.pathname}`)
