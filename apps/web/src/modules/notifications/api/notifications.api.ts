import { ApiClient, organizationContext } from '@/services/api'
import { notificationListSchema } from '../schema/notification.schema'
import type { AppNotification } from '../types/notification.types'

/** Notifications of the active organization: the latest 30 (docs/api/backend/07-API-REFERENCE.md). */
const org = (path: string) => organizationContext.path(path)

export const notificationKeys = {
  all: ['notifications'] as const,
}

export const notificationsApi = {
  list(): Promise<AppNotification[]> {
    return ApiClient.get(org('/notifications'), { schema: notificationListSchema })
  },
  markRead(id: string): Promise<void> {
    return ApiClient.post(org('/notifications/read'), { ids: [id] })
  },
  /** No ids = all. */
  markAllRead(): Promise<void> {
    return ApiClient.post(org('/notifications/read'), {})
  },
}
