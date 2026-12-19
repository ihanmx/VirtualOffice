import { http } from 'msw'
import { env } from '@/config/env'
import { reply } from '../server/cors'
import { currentMembership } from '../server/currentUser'

/**
 * MOCK BACKEND — the office layout endpoints (docs/api/world-contract.md §4). Laravel will store
 * the settings and push them to the world server's internal API; the mock forwards straight to the
 * local world server (apps/world, `npm run dev`) with its DEVELOPMENT internal secret.
 */
const WORLD_INTERNAL = 'http://localhost:4001'
const DEV_INTERNAL_SECRET = 'cirvo-world-internal-dev-secret'

async function world(path: string, init?: RequestInit): Promise<Response | null> {
  try {
    return await fetch(`${WORLD_INTERNAL}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${DEV_INTERNAL_SECRET}`,
        'Content-Type': 'application/json',
      },
    })
  } catch {
    return null
  }
}

const offline = (request: Request) =>
  reply(
    request,
    { message: 'The office server is not running. Start apps/world with npm run dev.' },
    503,
  )

const api = (path: string) => `${env.apiBaseUrl}${path}`

export const officeHandlers = [
  http.get(api('/office/templates'), async ({ request }) => {
    if (!currentMembership(request)) return reply(request, { message: 'Forbidden.' }, 403)
    const response = await world('/templates')
    return response ? reply(request, await response.json(), response.status) : offline(request)
  }),

  http.get(api('/office'), async ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return reply(request, { message: 'Forbidden.' }, 403)
    const response = await world(`/offices/${encodeURIComponent(caller.organizationId)}`)
    return response ? reply(request, await response.json(), response.status) : offline(request)
  }),

  http.put(api('/office'), async ({ request }) => {
    const caller = currentMembership(request)
    if (!caller) return reply(request, { message: 'Forbidden.' }, 403)
    if (caller.role !== 'org_admin' && caller.role !== 'super_admin') {
      return reply(request, { message: 'Only admins can change the office.' }, 403)
    }
    const body = await request.text()
    const path = `/offices/${encodeURIComponent(caller.organizationId)}`
    const saved = await world(path, { method: 'PUT', body })
    if (!saved) return offline(request)
    if (saved.status !== 204)
      return reply(request, await saved.json(), saved.status === 422 ? 422 : 500)
    const response = await world(path)
    return response ? reply(request, await response.json()) : offline(request)
  }),
]
