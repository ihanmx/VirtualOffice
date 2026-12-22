import { useAuditEntries } from '@/shared/hooks/useAuditEntries'
import { platformKeys } from '../api/platform.api'
import { platformAuditApi } from '../api/platformAudit.api'

/** The platform's audit log, all of it or one action. */
export function usePlatformAuditLog(action: string | undefined) {
  return useAuditEntries(platformKeys.auditLogs, platformAuditApi.page, { action })
}
