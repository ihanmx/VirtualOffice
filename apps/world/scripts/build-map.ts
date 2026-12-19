/**
 * Builds the office layout templates in maps/templates/*.json — Tiled JSON maps, so a designer can
 * open and redraw them in the Tiled editor (https://www.mapeditor.org). Run: npm run map
 *
 * A template has walls (layer `walls`) and room AREAS (layer `rooms`). Each organization picks a
 * template, then decides per area: a room (name, access) or open space (docs/api/world-contract.md).
 */
import { mkdirSync, writeFileSync } from 'node:fs'

const TILE = 32
const TOP_H = 8 // rows of the top rooms
const LOBBY_H = 5

type Access = 'public' | 'members' | 'guests' | 'private'
interface AreaDef {
  name: string
  color: string
  access?: Access
}
interface TemplateDef {
  id: string
  name: string
  description: string
  width: number
  height: number
  top: AreaDef[]
  bottom: AreaDef[]
}

const C = {
  purple: '#7c5cff',
  blue: '#2f80ed',
  teal: '#17a2b8',
  amber: '#f2994a',
  pink: '#e05fb0',
  green: '#27ae60',
  grey: '#9aa3b5',
}

const TEMPLATES: TemplateDef[] = [
  {
    id: 'small-team',
    name: 'Small team',
    description: 'Two studios, a focus room, lounge and mentor desks around a lobby.',
    width: 40,
    height: 24,
    top: [
      { name: 'Studio A', color: C.purple },
      { name: 'Studio B', color: C.blue },
      { name: 'Focus room', color: C.teal },
    ],
    bottom: [
      { name: 'Lounge', color: C.amber },
      { name: 'Mentor desks', color: C.pink, access: 'private' },
    ],
  },
  {
    id: 'bootcamp',
    name: 'Bootcamp',
    description: 'Three classrooms for cohorts, mentor desks, a lounge and a quiet room.',
    width: 48,
    height: 26,
    top: [
      { name: 'Classroom A', color: C.purple },
      { name: 'Classroom B', color: C.blue },
      { name: 'Classroom C', color: C.green },
    ],
    bottom: [
      { name: 'Lounge', color: C.amber },
      { name: 'Quiet room', color: C.teal },
      { name: 'Mentor desks', color: C.pink, access: 'private' },
    ],
  },
  {
    id: 'large-office',
    name: 'Large office',
    description: 'Four team studios, two meeting rooms, a lounge and mentor desks.',
    width: 60,
    height: 26,
    top: [
      { name: 'Studio A', color: C.purple },
      { name: 'Studio B', color: C.blue },
      { name: 'Studio C', color: C.green },
      { name: 'Studio D', color: C.teal },
    ],
    bottom: [
      { name: 'Meeting room 1', color: C.blue },
      { name: 'Meeting room 2', color: C.purple },
      { name: 'Lounge', color: C.amber },
      { name: 'Mentor desks', color: C.pink, access: 'private' },
    ],
  },
]

const prop = (name: string, value: string) => ({ name, type: 'string', value })
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

interface Area {
  name: string
  color: string
  access: Access
  x: number
  y: number
  w: number
  h: number
}

function build(def: TemplateDef) {
  const { width: W, height: H } = def
  const walls = new Array<number>(W * H).fill(0)
  const set = (x: number, y: number) => {
    walls[y * W + x] = 2
  }
  const clear = (x: number, y: number) => {
    walls[y * W + x] = 0
  }
  const areas: Area[] = []

  for (let x = 0; x < W; x++) {
    set(x, 0)
    set(x, H - 1)
  }
  for (let y = 0; y < H; y++) {
    set(0, y)
    set(W - 1, y)
  }

  const topWallY = TOP_H + 1
  const lobbyTop = topWallY + 1
  const bottomWallY = lobbyTop + LOBBY_H
  const bottomTop = bottomWallY + 1
  for (let x = 1; x < W - 1; x++) {
    set(x, topWallY)
    set(x, bottomWallY)
  }

  /** A row of rooms side by side, walls between them, a 2-tile door into the lobby each. */
  const row = (defs: AreaDef[], y0: number, h: number, doorY: number) => {
    const inner = W - 2 - (defs.length - 1)
    let x = 1
    defs.forEach((area, i) => {
      const w = Math.floor(inner / defs.length) + (i < inner % defs.length ? 1 : 0)
      areas.push({ ...area, access: area.access ?? 'public', x, y: y0, w, h })
      const door = x + Math.floor(w / 2) - 1
      clear(door, doorY)
      clear(door + 1, doorY)
      x += w
      if (i < defs.length - 1) {
        for (let y = y0; y < y0 + h; y++) set(x, y)
        x += 1
      }
    })
  }

  row(def.top, 1, TOP_H, topWallY)
  areas.push({
    name: 'Lobby',
    color: C.grey,
    access: 'public',
    x: 1,
    y: lobbyTop,
    w: W - 2,
    h: LOBBY_H,
  })
  row(def.bottom, bottomTop, H - 1 - bottomTop, bottomWallY)

  const tileLayer = (id: number, name: string, data: number[]) => ({
    id,
    name,
    type: 'tilelayer',
    width: W,
    height: H,
    x: 0,
    y: 0,
    opacity: 1,
    visible: true,
    data,
  })

  let objectId = 1
  return {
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
    properties: [prop('id', def.id), prop('name', def.name), prop('description', def.description)],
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
      tileLayer(1, 'floor', new Array<number>(W * H).fill(1)),
      tileLayer(2, 'walls', walls),
      {
        id: 3,
        name: 'rooms',
        type: 'objectgroup',
        opacity: 1,
        visible: true,
        x: 0,
        y: 0,
        objects: areas.map((area) => ({
          id: objectId++,
          name: area.name,
          type: 'area',
          x: area.x * TILE,
          y: area.y * TILE,
          width: area.w * TILE,
          height: area.h * TILE,
          rotation: 0,
          visible: true,
          properties: [
            prop('area', slug(area.name)),
            prop('access', area.access),
            prop('color', area.color),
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
            x: Math.floor(W / 2) * TILE,
            y: (lobbyTop + 2) * TILE,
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
}

const dir = new URL('../maps/templates/', import.meta.url)
mkdirSync(dir, { recursive: true })
for (const def of TEMPLATES) {
  writeFileSync(new URL(`${def.id}.json`, dir), `${JSON.stringify(build(def))}\n`)
  console.log(`Wrote maps/templates/${def.id}.json`)
}
