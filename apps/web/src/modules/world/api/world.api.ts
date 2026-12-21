import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'
import { backendMapSchema, backendRoomSchema, worldTokenSchema } from '../schema/world.schema'

/** An office (workspace) with its map and rooms (docs/api/backend/07-API-REFERENCE.md). */
export const workspaceSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    map: backendMapSchema.nullish().catch(null),
    rooms: z.array(backendRoomSchema).nullish().catch(null),
  })
  .loose()

export type Workspace = z.infer<typeof workspaceSchema>

export const worldApi = {
  workspaces(): Promise<Workspace[]> {
    return ApiClient.getAll(organizationContext.path('/workspaces'), {
      schema: workspaceSchema,
    })
  },

  /** Single-use token (120 s) and the world server URL for one office. */
  token(workspaceId: string): Promise<z.infer<typeof worldTokenSchema>> {
    return ApiClient.post(
      organizationContext.path(`/workspaces/${encodeURIComponent(workspaceId)}/world-token`),
      undefined,
      { schema: worldTokenSchema },
    )
  },

  /** Guests (once admitted): a token for the office of their link. */
  guestToken(workspaceId: string): Promise<z.infer<typeof worldTokenSchema>> {
    return ApiClient.post(
      '/guest/world-token',
      { workspace_id: workspaceId },
      { schema: worldTokenSchema },
    )
  },
}
