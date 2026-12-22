import { ApiClient, type Paginated } from '@/services/api'
import { auditLogDtoSchema, type AuditLogDto } from '@/shared/schema/auditLog.schema'

export const platformAuditApi = {
  /** Newest first; `action` is one exact action, e.g. "organization.approved". */
  page(action: string | null, page: number): Promise<Paginated<AuditLogDto>> {
    return ApiClient.getPaginated('/platform/audit-logs', {
      params: { action: action ?? undefined, page },
      schema: auditLogDtoSchema,
    })
  },
}
