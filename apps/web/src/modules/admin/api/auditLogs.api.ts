import { ApiClient, organizationContext, type Paginated } from '@/services/api'
import type { AuditFilters } from '@/shared/hooks/useAuditEntries'
import { auditLogDtoSchema, type AuditLogDto } from '@/shared/schema/auditLog.schema'

export interface OrganizationAuditFilters extends AuditFilters {
  /** User id (not membership id) of who did it. */
  actor_user_id?: string
  /** First and last day, `YYYY-MM-DD`. */
  from?: string
  to?: string
}

/** The organization's audit trail, newest first (docs/backend/07-API-REFERENCE.md). */
export const auditLogsApi = {
  page(filters: OrganizationAuditFilters, page: number): Promise<Paginated<AuditLogDto>> {
    return ApiClient.getPaginated(organizationContext.path('/audit-logs'), {
      params: { ...filters, page },
      schema: auditLogDtoSchema,
    })
  },
}
