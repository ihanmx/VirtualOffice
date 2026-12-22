import { ApiClient, type Paginated } from '@/services/api'
import { auditLogDtoSchema, type AuditLogDto } from '@/shared/schema/auditLog.schema'

export const platformAuditApi = {
  /** Newest first; `action` is one exact action, e.g. "organization.approved". */
  page({ action }: { action?: string }, page: number): Promise<Paginated<AuditLogDto>> {
    return ApiClient.getPaginated('/platform/audit-logs', {
      params: { action, page },
      schema: auditLogDtoSchema,
    })
  },
}
