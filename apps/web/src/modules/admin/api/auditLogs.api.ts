import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'

/** The organization's audit trail, newest first (docs/api/backend/07-API-REFERENCE.md). */
export const auditLogDtoSchema = z
  .object({
    id: z.string(),
    /** e.g. "schedule.deleted", "access_link.created". */
    action: z.string(),
    actor: z.object({ name: z.string() }).loose().nullish(),
    target_type: z.string().nullish(),
    before: z.record(z.string(), z.unknown()).nullish().catch(null),
    after: z.record(z.string(), z.unknown()).nullish().catch(null),
    reason: z.string().nullish(),
    created_at: z.string(),
  })
  .loose()

export type AuditLogDto = z.infer<typeof auditLogDtoSchema>

export const auditLogsApi = {
  /** The latest page (50 entries). */
  latest(): Promise<AuditLogDto[]> {
    return ApiClient.getPaginated(organizationContext.path('/audit-logs'), {
      schema: auditLogDtoSchema,
    }).then((page) => page.items)
  },
}
