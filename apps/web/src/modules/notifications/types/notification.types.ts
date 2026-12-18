import type { z } from 'zod'
import type { notificationSchema } from '../schema/notification.schema'

export type AppNotification = z.infer<typeof notificationSchema>
