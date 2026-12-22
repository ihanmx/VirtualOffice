import type { QueryKey } from '@tanstack/react-query'
import { useMemo } from 'react'
import type { Paginated } from '@/services/api'
import { toAuditEntry, type AuditLogDto } from '../schema/auditLog.schema'
import { usePagedList } from './usePagedList'

export interface AuditFilters {
  /** One exact action, e.g. "organization.approved". */
  action?: string
}

/** What useAuditEntries returns, for the component that draws the log. */
export type AuditEntries = ReturnType<typeof useAuditEntries>

/** An audit log, newest first, page by page: all of it or what matches the filters. */
export function useAuditEntries<F extends AuditFilters>(
  queryKey: QueryKey,
  fetchPage: (filters: Partial<F>, page: number) => Promise<Paginated<AuditLogDto>>,
  filters: F,
) {
  const all = usePagedList([...queryKey, {}], (page) => fetchPage({}, page))
  // Without a filter this is the same list (one request).
  const list = usePagedList([...queryKey, filters], (page) => fetchPage(filters, page))

  const entries = useMemo(() => list.items.map(toAuditEntry), [list.items])
  // The API has no list of actions: offer the ones that happened.
  const actions = useMemo(() => {
    const seen = new Set([...all.items, ...list.items].map((item) => item.action))
    if (filters.action) seen.add(filters.action)
    return [...seen].toSorted()
  }, [all.items, list.items, filters.action])

  return { ...list, entries, actions }
}
