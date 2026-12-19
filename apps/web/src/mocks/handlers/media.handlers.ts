import { SignJWT } from 'jose'
import { http } from 'msw'
import { env } from '@/config/env'
import { reply } from '../server/cors'
import { currentMembership } from '../server/currentUser'

/**
 * MOCK BACKEND — `POST /media/token` (docs/api/media-contract.md). Laravel signs a LiveKit access
 * token. The mock uses the `livekit-server --dev` key pair (devkey / secret), so the local LiveKit
 * from docker-compose accepts it. Never use these keys outside development.
 */
const DEV_API_KEY = 'devkey'
const DEV_API_SECRET = 'secret'
const TTL_SECONDS = 6 * 60 * 60

export const mediaHandlers = [
  http.post(`${env.apiBaseUrl}/media/token`, async ({ request }) => {
    const caller = currentMembership(request)
    if (!caller)
      return reply(request, { message: 'You are not a member of this organization.' }, 403)
    const token = await new SignJWT({
      name: caller.account.name,
      video: {
        room: `office-${caller.organizationId}`,
        roomJoin: true,
        canPublish: true,
        canSubscribe: true,
        canPublishData: true,
      },
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuer(DEV_API_KEY)
      .setSubject(caller.account.id)
      .setNotBefore('0s')
      .setExpirationTime(`${TTL_SECONDS}s`)
      .sign(new TextEncoder().encode(DEV_API_SECRET))
    return reply(request, { data: { token, url: env.livekitUrl } })
  }),
]
