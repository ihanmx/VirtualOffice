import { ApiClient } from '@/services/api'
import { worldTokenSchema } from '../schema/world.schema'

/** The world token (docs/api/world-contract.md): Laravel signs it, the world server checks it. */
export const worldApi = {
  token(): Promise<{ token: string; expires_in: number }> {
    return ApiClient.post('/world/token', undefined, { schema: worldTokenSchema })
  },
}
