import { useEffect, useRef, useSyncExternalStore } from 'react'
import { realtime, type RealtimeStatus } from '@/services/realtime'

/** "connected", "connecting", "reconnecting"… — e.g. to fall back to polling while disconnected. */
export function useRealtimeStatus(): RealtimeStatus {
  return useSyncExternalStore(realtime.subscribe, realtime.status)
}

interface Handlers<T> {
  /** Called for every event. May change between renders. */
  onEvent: (payload: T) => void
  /**
   * Called when the subscription is (re)established. Events sent while connecting or
   * reconnecting are not replayed, so reload the data here to catch up.
   */
  onSubscribed?: () => void
}

function useLatest<T>(value: T) {
  const ref = useRef(value)
  useEffect(() => {
    ref.current = value
  })
  return ref
}

/**
 * Listen to a server event on a private channel while the component is mounted, e.g.
 * `useRealtimeEvent('organization.5.attendance', 'attendance.updated', { onEvent: refresh })`.
 * `channel` null = not yet known (no session).
 */
export function useRealtimeEvent<T>(channel: string | null, event: string, handlers: Handlers<T>) {
  const latest = useLatest(handlers)

  useEffect(() => {
    if (!channel) return
    const listener = (payload: T) => latest.current.onEvent(payload)
    const subscribed = () => latest.current.onSubscribed?.()
    // A leading dot: the event's own name (Laravel `broadcastAs`), not a PHP class name.
    const subscription = realtime.connect().private(channel)
    subscription.subscribed(subscribed).listen(`.${event}`, listener)
    return () => {
      subscription.stopListening(`.${event}`, listener)
    }
  }, [channel, event, latest])
}

/** Laravel broadcast notifications for a user (`App.Models.User.{id}` channel). */
export function useRealtimeNotification<T>(userId: string | null, handlers: Handlers<T>) {
  const latest = useLatest(handlers)

  useEffect(() => {
    if (!userId) return
    const listener = (notification: T) => latest.current.onEvent(notification)
    const subscribed = () => latest.current.onSubscribed?.()
    const channel = realtime.connect().private(`App.Models.User.${userId}`)
    channel.subscribed(subscribed).notification(listener)
    return () => {
      channel.stopListeningForNotification(listener)
    }
  }, [userId, latest])
}
