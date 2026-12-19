import { z } from 'zod'
import { ApiClient } from '@/services/api'

/**
 * The organization's office layout (docs/api/world-contract.md §4): a template + rooms in its
 * areas. Laravel stores it and pushes it to the world server, which applies it live.
 */
const access = z.enum(['public', 'members', 'guests', 'private'])

export const officeTemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  width: z.number(),
  height: z.number(),
  areas: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      x: z.number(),
      y: z.number(),
      w: z.number(),
      h: z.number(),
      color: z.string(),
      access,
    }),
  ),
})

export const officeSettingsSchema = z.object({
  template: z.string(),
  rooms: z.array(
    z.object({
      area: z.string(),
      name: z.string(),
      access,
      roles: z.array(z.string()).optional(),
      rules: z.record(z.string(), z.boolean()).optional(),
    }),
  ),
})

export type OfficeTemplate = z.infer<typeof officeTemplateSchema>
export type OfficeSettings = z.infer<typeof officeSettingsSchema>
export type OfficeRoomSetting = OfficeSettings['rooms'][number]

export const officeKeys = {
  templates: ['office', 'templates'] as const,
  settings: ['office', 'settings'] as const,
}

export const officeApi = {
  templates(): Promise<OfficeTemplate[]> {
    return ApiClient.get('/office/templates', { schema: z.array(officeTemplateSchema) })
  },
  settings(): Promise<OfficeSettings> {
    return ApiClient.get('/office', { schema: officeSettingsSchema })
  },
  save(settings: OfficeSettings): Promise<OfficeSettings> {
    return ApiClient.put('/office', settings, { schema: officeSettingsSchema })
  },
}
