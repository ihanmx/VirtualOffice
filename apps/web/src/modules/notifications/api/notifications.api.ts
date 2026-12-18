import { ApiClient } from '@/services/api'
import { notificationListSchema } from '../schema/notification.schema'
import type { AppNotification } from '../types/notification.types'

/** Notification endpoints (Laravel API). Contract: docs/api/realtime-contract.md. */
export const notificationEndpoints = {
  list: '/notifications',
  read: (id: string) => `/notifications/${encodeURIComponent(id)}/read`,
  readAll: '/notifications/read-all',
} as const

export const notificationKeys = {
  all: ['notifications'] as const,
}

export const notificationsApi = {
  list(): Promise<AppNotification[]> {
    return ApiClient.get(notificationEndpoints.list, { schema: notificationListSchema })
  },
  markRead(id: string): Promise<void> {
    return ApiClient.post(notificationEndpoints.read(id))
  },
  markAllRead(): Promise<void> {
    return ApiClient.post(notificationEndpoints.readAll)
  },
}
