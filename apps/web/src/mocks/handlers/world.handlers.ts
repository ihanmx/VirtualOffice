import { SignJWT } from 'jose'
import { http } from 'msw'
import { env } from '@/config/env'
import { reply } from '../server/cors'
import { currentMembership } from '../server/currentUser'

/**
 * MOCK BACKEND — `POST /world/token` (docs/api/world-contract.md). Laravel signs a short-lived
 * HS256 JWT for the world server. The mock signs with the world server's DEVELOPMENT secret, so a
 * local `apps/world` (npm run dev) accepts it. Never use this secret outside development.
 */
const DEV_WORLD_SECRET = 'cirvo-world-dev-secret'
const TTL_SECONDS = 10 * 60

export const worldHandlers = [
  http.post(`${env.apiBaseUrl}/world/token`, async ({ request }) => {
    const caller = currentMembership(request)
    if (!caller)
      return reply(request, { message: 'You are not a member of this organization.' }, 403)
    const token = await new SignJWT({
      name: caller.account.name,
      org: caller.organizationId,
      role: caller.role,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(caller.account.id)
      .setAudience('world')
      .setIssuedAt()
      .setExpirationTime(`${TTL_SECONDS}s`)
      .sign(new TextEncoder().encode(DEV_WORLD_SECRET))
    return reply(request, {
      data: { token, expires_in: TTL_SECONDS },
    })
  }),
]
