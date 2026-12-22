import { z } from 'zod'
import { ApiClient } from '@/services/api'
import { ORGANIZATION_STATUSES } from './platform.api'

const count = z.coerce.number().default(0)

/** The whole platform in numbers (`GET /platform/overview`). Money is in cents. */
const overviewSchema = z.object({
  organizations: z.object({ active: count, pending: count, rejected: count, suspended: count }),
  subscriptions: z
    .array(z.object({ plan: z.string(), status: z.string(), total: count }))
    .default([]),
  revenue: z.object({
    currency: z.string().default('USD'),
    last_30_days: count,
    paid_invoices_30_days: count,
    open_invoices: count,
  }),
  usage: z.object({
    users: count,
    active_members: count,
    workspaces: count,
    rooms: count,
    recordings: count,
    storage_bytes: count,
  }),
  inbox: z.object({ unhandled_messages: count }),
  /** New companies per week; `week` is the week's first day. */
  signups: z.array(z.object({ week: z.string(), total: count })).default([]),
  recent_organizations: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        status: z.enum(ORGANIZATION_STATUSES),
        created_at: z.string().nullish(),
      }),
    )
    .default([]),
  health: z.object({
    database: z.boolean(),
    cache: z.boolean(),
    queue_backlog: count,
    failed_jobs_24h: count,
    recording_uploads_failed: count,
    drive_connections_needing_attention: count,
  }),
})
export type PlatformOverview = z.infer<typeof overviewSchema>

export const overviewApi = {
  get(): Promise<PlatformOverview> {
    return ApiClient.get('/platform/overview', { schema: overviewSchema })
  },
}
