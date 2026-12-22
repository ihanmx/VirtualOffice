import { z } from 'zod'
import { ApiClient } from '@/services/api'

const settingsSchema = z.object({
  /** Companies can register themselves on the website. */
  registration_open: z.boolean(),
})
export type PlatformSettings = z.infer<typeof settingsSchema>

export const settingsApi = {
  get(): Promise<PlatformSettings> {
    return ApiClient.get('/platform/settings', { schema: settingsSchema })
  },
  change(body: Partial<PlatformSettings>): Promise<PlatformSettings> {
    return ApiClient.patch('/platform/settings', body, { schema: settingsSchema })
  },
}
