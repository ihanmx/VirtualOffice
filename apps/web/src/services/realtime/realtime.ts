import Echo, { type ConnectionStatus } from 'laravel-echo'
import Pusher from 'pusher-js'
import { env } from '@/config/env'
import { ApiClient } from '../api'

export type RealtimeStatus = ConnectionStatus | 'off'

type Listener = () => void

let echo: Echo<'reverb'> | null = null
let stopWatching: (() => void) | null = null
let status: RealtimeStatus = 'off'
const listeners = new Set<Listener>()

function setStatus(next: RealtimeStatus): void {
  if (next === status) return
  status = next
  listeners.forEach((listener) => listener())
}

function createEcho(): Echo<'reverb'> {
  return new Echo({
    broadcaster: 'reverb',
    Pusher,
    key: env.reverb.key,
    wsHost: env.reverb.host,
    wsPort: env.reverb.port,
    wssPort: env.reverb.port,
    forceTLS: env.reverb.tls,
    enabledTransports: ['ws', 'wss'],
    // Private channels are authorized by the API with the same session as every other request
    // (cookie + CSRF, or Bearer token): see services/api/sessionStrategy.ts.
    channelAuthorization: {
      endpoint: env.broadcastAuthUrl,
      transport: 'ajax',
      customHandler: ({ socketId, channelName }, callback) => {
        ApiClient.post<{ auth: string; channel_data?: string }>(env.broadcastAuthUrl, {
          socket_id: socketId,
          channel_name: channelName,
        })
          .then((data) => callback(null, data))
          .catch((error: unknown) =>
            callback(error instanceof Error ? error : new Error(String(error)), null),
          )
      },
    },
  })
}

/**
 * The one WebSocket connection to Laravel Reverb (Pusher protocol), shared by every feature:
 * attendance updates, notifications, later chat and recording uploads (SRS §10).
 * Opened when the user is signed in, closed on sign-out.
 */
export const realtime = {
  /** The connection, opened on first use. */
  connect(): Echo<'reverb'> {
    if (!echo) {
      echo = createEcho()
      stopWatching = echo.connector.onConnectionChange(setStatus)
      setStatus(echo.connectionStatus())
    }
    return echo
  },

  disconnect(): void {
    stopWatching?.()
    stopWatching = null
    echo?.disconnect()
    echo = null
    setStatus('off')
  },

  status: (): RealtimeStatus => status,

  subscribe(listener: Listener): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}
