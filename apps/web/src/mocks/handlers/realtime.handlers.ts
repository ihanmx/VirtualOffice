import { http, ws } from 'msw'
import { env } from '@/config/env'
import { reply } from '../server/cors'
import { currentAccount } from '../server/currentUser'
import { mockRealtime } from '../server/realtime'

/**
 * MOCK BACKEND — Laravel Reverb (Pusher protocol 7) and `/broadcasting/auth`
 * (docs/api/realtime-contract.md). Enough of the protocol for laravel-echo + pusher-js:
 * connection_established, subscribe / subscription_succeeded, ping / pong, server events.
 */

const scheme = env.reverb.tls ? 'wss' : 'ws'
const reverb = ws.link(`${scheme}://${env.reverb.host}:${env.reverb.port}/app/${env.reverb.key}*`)

const frame = (event: string, data: unknown, channel?: string) =>
  JSON.stringify({ event, ...(channel ? { channel } : {}), data: JSON.stringify(data) })

/** Who may listen where (Laravel `routes/channels.php`). */
function mayJoin(channel: string, request: Request): boolean {
  const account = currentAccount(request)
  if (!account) return false
  const user = channel.match(/^private-App\.Models\.User\.(.+)$/)?.[1]
  if (user) return user === account.id
  const org = channel.match(/^private-organization\.([^.]+)\./)?.[1]
  if (org) return account.memberships.some((m) => m.organizationId === org)
  return false
}

export const realtimeHandlers = [
  http.post(env.broadcastAuthUrl, async ({ request }) => {
    const { socket_id: socketId, channel_name: channel } = (await request.json()) as {
      socket_id?: string
      channel_name?: string
    }
    if (!socketId || !channel || !mayJoin(channel, request)) {
      return reply(request, { message: 'Forbidden.' }, 403)
    }
    // Real Reverb checks an HMAC signature; the mock only needs a value.
    return reply(request, { auth: `${env.reverb.key}:mock-${socketId}-${channel}` })
  }),

  reverb.addEventListener('connection', ({ client }) => {
    const subscribed = new Set<string>()
    client.send(
      frame('pusher:connection_established', {
        socket_id: `${Math.floor(Math.random() * 1e6)}.${Math.floor(Math.random() * 1e6)}`,
        activity_timeout: 120,
      }),
    )

    const stop = mockRealtime.onPublish((message) => {
      if (subscribed.has(message.channel)) {
        client.send(frame(message.event, message.data, message.channel))
      }
    })

    client.addEventListener('message', (event) => {
      if (typeof event.data !== 'string') return
      const message = JSON.parse(event.data) as {
        event: string
        data?: { channel?: string; auth?: string }
      }
      const channel = message.data?.channel
      switch (message.event) {
        case 'pusher:ping':
          client.send(frame('pusher:pong', {}))
          break
        case 'pusher:subscribe':
          if (!channel) return
          if (channel.startsWith('private-') && !message.data?.auth) {
            client.send(frame('pusher:subscription_error', { status: 403 }, channel))
            return
          }
          subscribed.add(channel)
          client.send(frame('pusher_internal:subscription_succeeded', {}, channel))
          break
        case 'pusher:unsubscribe':
          if (channel) subscribed.delete(channel)
          break
      }
    })

    client.addEventListener('close', stop)
  }),
]
