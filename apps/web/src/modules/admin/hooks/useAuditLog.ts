import { useQuery } from '@tanstack/react-query'
import { organizationContext } from '@/services/api'
import { toAuditEntry } from '@/shared/schema/auditLog.schema'
import { auditLogsApi } from '../api/auditLogs.api'

/** The latest audit entries. */
export function useAuditLog() {
  return useQuery({
    queryKey: ['audit-logs', organizationContext.get()],
    queryFn: auditLogsApi.latest,
    select: (rows) => rows.map(toAuditEntry),
  })
}
