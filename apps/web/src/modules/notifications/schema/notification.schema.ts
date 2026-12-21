import { z } from 'zod'

/** Backend attendance status → the app's status key (for `{{status}}` in texts). */
const APP_STATUS: Record<string, string> = {
  on_time: 'onTime',
  pending_review: 'pending',
}

/**
 * `GET /orgs/{org}/notifications` item. The backend's `type` (e.g. "schedule.changed") becomes
 * `data.kind`, the stable key the app reads; message sender and statuses are flattened for texts.
 */
export const notificationSchema = z
  .object({
    id: z.union([z.string(), z.number()]).transform(String),
    type: z.string(),
    /** What it is about, e.g. the conversation of a message. */
    subject_id: z.string().nullish(),
    data: z.record(z.string(), z.unknown()).default({}),
    read_at: z.string().nullable(),
    created_at: z.string(),
  })
  .transform(({ id, type, subject_id, data, read_at, created_at }) => {
    const status =
      typeof data.status === 'string' ? (APP_STATUS[data.status] ?? data.status) : undefined
    const from = data.from as { name?: string } | undefined
    return {
      id,
      subjectId: subject_id ?? undefined,
      data: {
        ...data,
        kind: type,
        ...(status ? { status } : {}),
        ...(from?.name ? { from: from.name } : {}),
      },
      read_at,
      created_at,
    }
  })

export const notificationListSchema = z.array(notificationSchema)

/** Broadcast payload (when a realtime server is added): the notification data plus id and type. */
export const broadcastNotificationSchema = z.looseObject({
  id: z.union([z.string(), z.number()]).transform(String),
  kind: z.string(),
})
