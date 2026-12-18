import { http } from 'msw'
import { env } from '@/config/env'
import { reply } from '../server/cors'
import { currentAccount } from '../server/currentUser'
import { mockNotifications } from '../server/notifications'

/** MOCK BACKEND — the notification endpoints of docs/api/realtime-contract.md. */

const api = (path: string) => `${env.apiBaseUrl}${path}`
const unauthenticated = (request: Request) => reply(request, { message: 'Unauthenticated.' }, 401)

export const notificationHandlers = [
  http.get(api('/notifications'), ({ request }) => {
    const account = currentAccount(request)
    if (!account) return unauthenticated(request)
    return reply(request, { data: mockNotifications.list(account.id, Date.now()) })
  }),

  http.post(api('/notifications/read-all'), ({ request }) => {
    const account = currentAccount(request)
    if (!account) return unauthenticated(request)
    mockNotifications.markAllRead(account.id, Date.now())
    return reply(request, null, 204)
  }),

  http.post(api('/notifications/:id/read'), ({ request, params }) => {
    const account = currentAccount(request)
    if (!account) return unauthenticated(request)
    const found = mockNotifications.markRead(account.id, String(params.id), Date.now())
    return found ? reply(request, null, 204) : reply(request, { message: 'Not found.' }, 404)
  }),
]
