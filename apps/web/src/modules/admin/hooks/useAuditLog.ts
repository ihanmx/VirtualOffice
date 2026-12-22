import { organizationContext } from '@/services/api'
import { useAuditEntries } from '@/shared/hooks/useAuditEntries'
import { auditLogsApi, type OrganizationAuditFilters } from '../api/auditLogs.api'

/** The organization's audit log, all of it or what matches the filters. */
export function useAuditLog(filters: OrganizationAuditFilters) {
  return useAuditEntries(['audit-logs', organizationContext.get()], auditLogsApi.page, filters)
}
