import { z } from 'zod'

/**
 * Laravel database notification (`GET /notifications`). `data.kind` is the stable type the app
 * reads; `type` (the PHP class) is ignored. Contract: docs/api/realtime-contract.md.
 */
export const notificationSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  data: z.looseObject({ kind: z.string() }),
  read_at: z.iso.datetime().nullable(),
  created_at: z.iso.datetime(),
})

export const notificationListSchema = z.array(notificationSchema)

/** Broadcast payload on `App.Models.User.{id}`: the notification data plus id and type. */
export const broadcastNotificationSchema = z.looseObject({
  id: z.union([z.string(), z.number()]).transform(String),
  kind: z.string(),
})
