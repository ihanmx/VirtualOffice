/**
 * MOCK BACKEND — what Laravel's `broadcast()` does: push an event to everyone subscribed to a
 * channel through Reverb. The mock "server" lives in each browser tab, so events also travel to
 * the other tabs of this browser over a BroadcastChannel (an admin tab sees a student tab's join).
 */

export interface RealtimeMessage {
  /** Pusher channel name, e.g. "private-organization.org-hq.attendance". */
  channel: string
  event: string
  data: unknown
}

type Deliver = (message: RealtimeMessage) => void

const deliverers = new Set<Deliver>()
const bus = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('vo-mock-reverb')

bus?.addEventListener('message', (event: MessageEvent<RealtimeMessage>) => {
  deliverers.forEach((deliver) => deliver(event.data))
})

export const mockRealtime = {
  /** Broadcast to this tab and every other tab of the browser. */
  publish(message: RealtimeMessage): void {
    deliverers.forEach((deliver) => deliver(message))
    bus?.postMessage(message)
  },

  /** The WebSocket mock registers here to deliver messages to its connected clients. */
  onPublish(deliver: Deliver): () => void {
    deliverers.add(deliver)
    return () => deliverers.delete(deliver)
  },
}

/** Laravel's notification event name on `App.Models.User.{id}` channels. */
export const NOTIFICATION_EVENT = 'Illuminate\\Notifications\\Events\\BroadcastNotificationCreated'

export const channels = {
  attendance: (organizationId: string) => `private-organization.${organizationId}.attendance`,
  recordings: (organizationId: string) => `private-organization.${organizationId}.recordings`,
  user: (userId: string) => `private-App.Models.User.${userId}`,
}
