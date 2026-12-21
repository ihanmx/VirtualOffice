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

const meeting = (workspaceId: string, roomId: string, path: string) =>
  organizationContext.path(
    `/workspaces/${encodeURIComponent(workspaceId)}/rooms/${encodeURIComponent(roomId)}/meeting${path}`,
  )

export const mediaApi = {
  token(workspaceId: string, roomId: string | null): Promise<z.infer<typeof mediaTokenSchema>> {
    return ApiClient.post(
      organizationContext.path(`/workspaces/${encodeURIComponent(workspaceId)}/media-token`),
      { room_id: roomId },
      { schema: mediaTokenSchema },
    )
  },

  /** Raise or lower your own hand in a meeting room. */
  async hand(workspaceId: string, roomId: string, raised: boolean): Promise<void> {
    await ApiClient.put(meeting(workspaceId, roomId, '/hand'), { raised })
  },

  /** Guests: raise or lower their hand in their room. */
  async guestHand(workspaceId: string, roomId: string, raised: boolean): Promise<void> {
    await ApiClient.put('/guest/meeting/hand', {
      workspace_id: workspaceId,
      room_id: roomId,
      raised,
    })
  },

  /**
   * Hosts: mute one participant (`identity`), or everyone (null). "Everyone" is a lasting room
   * setting (`mute_all`) until a host turns it off again (`muted: false`).
   */
  async mute(
    workspaceId: string,
    roomId: string,
    identity: string | null,
    muted: boolean,
  ): Promise<void> {
    await ApiClient.post(meeting(workspaceId, roomId, '/mute'), { identity, muted })
  },

  /** Hosts: allow or stop screen sharing for one participant, or everyone (null). */
  async screenShare(
    workspaceId: string,
    roomId: string,
    identity: string | null,
    allowed: boolean,
  ): Promise<void> {
    await ApiClient.put(meeting(workspaceId, roomId, '/screen-share'), { identity, allowed })
  },

  /** Hosts: lower one raised hand, or all of them (null). */
  async lowerHands(workspaceId: string, roomId: string, identity: string | null): Promise<void> {
    await ApiClient.post(meeting(workspaceId, roomId, '/hands'), { identity })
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
