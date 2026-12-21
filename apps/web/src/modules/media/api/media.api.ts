import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'

/** LiveKit token for one office: a meeting room, or null for the open area (proximity voice). */
const mediaTokenSchema = z
  .object({
    token: z.string().min(1),
    /** LiveKit URL; the app falls back to VITE_LIVEKIT_URL. */
    url: z.string().optional(),
  })
  .loose()

export const mediaApi = {
  token(workspaceId: string, roomId: string | null): Promise<z.infer<typeof mediaTokenSchema>> {
    return ApiClient.post(
      organizationContext.path(`/workspaces/${encodeURIComponent(workspaceId)}/media-token`),
      { room_id: roomId },
      { schema: mediaTokenSchema },
    )
  },

  /** Guests: a token limited to what their link allows (the server picks the room). */
  guestToken(workspaceId: string): Promise<z.infer<typeof mediaTokenSchema>> {
    return ApiClient.post(
      '/guest/media-token',
      { workspace_id: workspaceId },
      { schema: mediaTokenSchema },
    )
  },
}
