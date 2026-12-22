import { useMemo } from 'react'
import { usePagedList } from '@/shared/hooks/usePagedList'
import { toAuditEntry } from '@/shared/schema/auditLog.schema'
import { platformKeys } from '../api/platform.api'
import { platformAuditApi } from '../api/platformAudit.api'

/** The platform's audit log, all of it or one action. */
export function usePlatformAuditLog(action: string | null) {
  const fetchPage = (only: string | null) => (page: number) => platformAuditApi.page(only, page)
  const all = usePagedList([...platformKeys.auditLogs, null], fetchPage(null))
  // Without a filter this is the same list (one request).
  const list = usePagedList([...platformKeys.auditLogs, action], fetchPage(action))

  const entries = useMemo(() => list.items.map(toAuditEntry), [list.items])
  // The API has no list of actions: offer the ones that happened.
  const actions = useMemo(
    () => [...new Set(all.items.map((item) => item.action))].toSorted(),
    [all.items],
  )
  return { ...list, entries, actions }
}
