import { ApiClient, organizationContext } from '@/services/api'
import { auditLogDtoSchema, type AuditLogDto } from '@/shared/schema/auditLog.schema'

/** The organization's audit trail, newest first (docs/api/backend/07-API-REFERENCE.md). */
export const auditLogsApi = {
  /** The latest page (50 entries). */
  latest(): Promise<AuditLogDto[]> {
    return ApiClient.getPaginated(organizationContext.path('/audit-logs'), {
      schema: auditLogDtoSchema,
    }).then((page) => page.items)
  },
}
