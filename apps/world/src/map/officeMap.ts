import { readdirSync, readFileSync } from 'node:fs'
import { z } from 'zod'

/** Roles inside an organization (SRS §3), as in the world token. */
export const ROLES = ['super_admin', 'org_admin', 'mentor', 'student', 'guest'] as const
export type Role = (typeof ROLES)[number]

/**
 * Who may enter a room (same values as the admin Rooms page):
 * public / members = every member, guests = members and guests, private = only `roles`.
 */
export const ACCESS = ['public', 'members', 'guests', 'private'] as const
export type Access = (typeof ACCESS)[number]

/** Private rooms without a role list admit staff. */
export const DEFAULT_PRIVATE_ROLES: Role[] = ['super_admin', 'org_admin', 'mentor']

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** A place in a template that can hold a room. */
export interface TemplateArea extends Rect {
  id: string
  name: string
  color: string
  access: Access
}

export interface OfficeTemplate {
  id: string
  name: string
  description: string
  width: number
  height: number
  tileSize: number
  /** 1 = wall / furniture. Index: y * width + x. */
  blocked: Uint8Array
  areas: TemplateArea[]
  spawn: { x: number; y: number }
  /** The Tiled JSON (rooms layer replaced per organization). */
  tiled: Record<string, unknown> & { layers: Record<string, unknown>[] }
}

export interface MapRoom extends Rect {
  /** The area id = the room id. */
  id: string
  name: string
  color: string
  access: Access
  roles: Role[]
}

/** One organization's office: a template + its own rooms. */
export interface OfficeMap {
  width: number
  height: number
  tileSize: number
  blocked: Uint8Array
  rooms: MapRoom[]
  spawn: { x: number; y: number }
  /** Tiled JSON sent to clients, so they draw what the server enforces. */
  tiled: unknown
}

const property = z.object({
  name: z.string(),
  value: z.union([z.string(), z.number(), z.boolean()]),
})
const props = (list?: z.infer<typeof property>[]) =>
  Object.fromEntries((list ?? []).map((p) => [p.name, String(p.value)]))

const tiledSchema = z.looseObject({
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  tilewidth: z.number().int().positive(),
  properties: z.array(property).optional(),
  layers: z.array(
    z.discriminatedUnion('type', [
      z.looseObject({ type: z.literal('tilelayer'), name: z.string(), data: z.array(z.number()) }),
      z.looseObject({
        type: z.literal('objectgroup'),
        name: z.string(),
        objects: z.array(
          z.looseObject({
            name: z.string(),
            x: z.number(),
            y: z.number(),
            width: z.number(),
            height: z.number(),
            properties: z.array(property).optional(),
          }),
        ),
      }),
    ]),
  ),
})

/** A template from its Tiled JSON (layers `walls`, `rooms` = areas, `spawns`). */
export function parseTemplate(json: unknown): OfficeTemplate {
  const tiled = tiledSchema.parse(json)
  const T = tiled.tilewidth
  const meta = props(tiled.properties)
  const layer = (name: string) => tiled.layers.find((l) => l.name === name)

  const walls = layer('walls')
  if (walls?.type !== 'tilelayer') throw new Error('Template needs a "walls" tile layer')
  const rooms = layer('rooms')
  if (rooms?.type !== 'objectgroup') throw new Error('Template needs a "rooms" object layer')

  const areas = rooms.objects.map((object): TemplateArea => {
    const p = props(object.properties)
    return {
      id: p.area ?? object.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: object.name,
      x: Math.round(object.x / T),
      y: Math.round(object.y / T),
      w: Math.round(object.width / T),
      h: Math.round(object.height / T),
      color: p.color ?? '#9aa3b5',
      access: (ACCESS as readonly string[]).includes(p.access ?? '')
        ? (p.access as Access)
        : 'public',
    }
  })

  const spawns = layer('spawns')
  const point = spawns?.type === 'objectgroup' ? spawns.objects[0] : undefined
  return {
    id: meta.id ?? 'template',
    name: meta.name ?? meta.id ?? 'Template',
    description: meta.description ?? '',
    width: tiled.width,
    height: tiled.height,
    tileSize: T,
    blocked: Uint8Array.from(walls.data, (gid) => (gid === 0 ? 0 : 1)),
    areas,
    spawn: point
      ? { x: Math.floor(point.x / T), y: Math.floor(point.y / T) }
      : { x: Math.floor(tiled.width / 2), y: Math.floor(tiled.height / 2) },
    tiled: tiled as OfficeTemplate['tiled'],
  }
}

/** Every template in maps/templates (id = file name). */
export function loadTemplates(
  dir = new URL('../../maps/templates/', import.meta.url),
): Map<string, OfficeTemplate> {
  const templates = new Map<string, OfficeTemplate>()
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const template = parseTemplate(JSON.parse(readFileSync(new URL(file, dir), 'utf8')))
    templates.set(file.replace(/\.json$/, ''), { ...template, id: file.replace(/\.json$/, '') })
  }
  return templates
}

export interface RoomSetting {
  area: string
  name: string
  access: Access
  roles?: Role[]
}

/**
 * The office of one organization: the template's walls with ITS rooms. Areas without a room are
 * open floor (no access rule).
 */
export function buildOfficeMap(template: OfficeTemplate, rooms: RoomSetting[]): OfficeMap {
  const byId = new Map(template.areas.map((area) => [area.id, area]))
  const mapRooms = rooms.flatMap((room): MapRoom[] => {
    const area = byId.get(room.area)
    if (!area) return []
    const roles =
      room.access === 'private' ? (room.roles?.length ? room.roles : DEFAULT_PRIVATE_ROLES) : []
    return [{ ...area, id: area.id, name: room.name, access: room.access, roles }]
  })

  const T = template.tileSize
  const roomObjects = mapRooms.map((room, index) => ({
    id: index + 1,
    name: room.name,
    type: 'room',
    x: room.x * T,
    y: room.y * T,
    width: room.w * T,
    height: room.h * T,
    rotation: 0,
    visible: true,
    properties: [
      { name: 'area', type: 'string', value: room.id },
      { name: 'access', type: 'string', value: room.access },
      { name: 'roles', type: 'string', value: room.roles.join(',') },
      { name: 'color', type: 'string', value: room.color },
    ],
  }))
  const tiled = {
    ...template.tiled,
    layers: template.tiled.layers.map((layer) =>
      layer.name === 'rooms' ? { ...layer, objects: roomObjects } : layer,
    ),
  }

  return {
    width: template.width,
    height: template.height,
    tileSize: T,
    blocked: template.blocked,
    rooms: mapRooms,
    spawn: template.spawn,
    tiled,
  }
}

export const isInside = (map: { width: number; height: number }, x: number, y: number) =>
  Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < map.width && y < map.height

export const isBlocked = (map: OfficeMap, x: number, y: number) =>
  !isInside(map, x, y) || map.blocked[y * map.width + x] === 1

/** The room containing the tile, or null (walls, doorways, open floor). */
export function roomAt(map: OfficeMap, x: number, y: number): MapRoom | null {
  return map.rooms.find((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) ?? null
}

export function mayEnter(room: MapRoom | null, role: Role): boolean {
  if (!room || room.access === 'guests') return true
  if (room.access === 'private') return room.roles.includes(role)
  return role !== 'guest'
}
