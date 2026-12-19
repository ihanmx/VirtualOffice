import { z } from 'zod'
import { ApiClient } from '@/services/api'

/** `POST /media/token` (docs/api/media-contract.md): Laravel signs a LiveKit access token. */
const mediaTokenSchema = z.object({
  token: z.string().min(1),
  /** LiveKit URL; the app falls back to VITE_LIVEKIT_URL. */
  url: z.string().optional(),
})

export const mediaApi = {
  token(): Promise<z.infer<typeof mediaTokenSchema>> {
    return ApiClient.post('/media/token', undefined, { schema: mediaTokenSchema })
  },
}
