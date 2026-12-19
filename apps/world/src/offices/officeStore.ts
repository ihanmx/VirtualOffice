import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { z } from 'zod'
import {
  ACCESS,
  buildOfficeMap,
  ROLES,
  type OfficeMap,
  type OfficeTemplate,
  type RoomSetting,
} from '../map/officeMap.ts'

/** Media / behaviour switches from the Rooms page, kept for the media service (not enforced here). */
const rulesSchema = z.record(z.string(), z.boolean())

export const officeConfigSchema = z.object({
  template: z.string().min(1),
  rooms: z
    .array(
      z.object({
        area: z.string().min(1),
        name: z.string().trim().min(2).max(40),
        access: z.enum(ACCESS),
        roles: z.array(z.enum(ROLES)).optional(),
        rules: rulesSchema.optional(),
      }),
    )
    .max(60),
})

/** One organization's office settings (docs/api/world-contract.md). */
export type OfficeConfig = z.infer<typeof officeConfigSchema>

export const DEFAULT_TEMPLATE = 'small-team'

/** A template with every area as a room, as designed. */
export const defaultConfig = (template: OfficeTemplate): OfficeConfig => ({
  template: template.id,
  rooms: template.areas.map((area) => ({ area: area.id, name: area.name, access: area.access })),
})

type Listener = (organizationId: string) => void

/**
 * Office settings per organization. Laravel is the source of truth and pushes changes here
 * (internal API); the store keeps the last copy on disk so a restart doesn't lose it.
 */
export class OfficeStore {
  readonly templates: Map<string, OfficeTemplate>
  private readonly file: string | null
  private readonly configs: Map<string, OfficeConfig>
  private readonly listeners = new Set<Listener>()

  constructor(templates: Map<string, OfficeTemplate>, file: string | null = null) {
    this.templates = templates
    this.file = file
    this.configs = new Map(file ? Object.entries(this.read(file)) : [])
  }

  get(organizationId: string): OfficeConfig {
    return this.configs.get(organizationId) ?? defaultConfig(this.template(DEFAULT_TEMPLATE))
  }

  /** The office map of an organization (its template + its rooms). */
  map(organizationId: string): OfficeMap {
    const config = this.get(organizationId)
    return buildOfficeMap(this.template(config.template), config.rooms as RoomSetting[])
  }

  /** Validate and save. Returns an error message for a config that doesn't fit its template. */
  set(organizationId: string, input: unknown): string | null {
    const parsed = officeConfigSchema.safeParse(input)
    if (!parsed.success) return parsed.error.issues[0]?.message ?? 'Invalid office'
    const config = parsed.data
    const template = this.templates.get(config.template)
    if (!template) return `Unknown template "${config.template}"`
    const areas = new Set(template.areas.map((a) => a.id))
    const used = new Set<string>()
    for (const room of config.rooms) {
      if (!areas.has(room.area)) return `Area "${room.area}" is not in template "${template.id}"`
      if (used.has(room.area)) return `Area "${room.area}" has two rooms`
      used.add(room.area)
    }
    this.configs.set(organizationId, config)
    this.write()
    this.listeners.forEach((listener) => listener(organizationId))
    return null
  }

  onChange(listener: Listener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private template(id: string): OfficeTemplate {
    const template = this.templates.get(id) ?? this.templates.get(DEFAULT_TEMPLATE)
    if (!template) throw new Error(`Template "${id}" not found`)
    return template
  }

  private read(file: string): Record<string, OfficeConfig> {
    try {
      return JSON.parse(readFileSync(file, 'utf8')) as Record<string, OfficeConfig>
    } catch {
      return {}
    }
  }

  private write(): void {
    if (!this.file) return
    mkdirSync(dirname(this.file), { recursive: true })
    writeFileSync(this.file, JSON.stringify(Object.fromEntries(this.configs), null, 2))
  }
}
