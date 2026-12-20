import { useQuery } from '@tanstack/react-query'
import { organizationContext } from '@/services/api'
import { auditLogsApi, type AuditLogDto } from '../api/auditLogs.api'
import type { AuditEntry } from '../types/admin.types'

const text = (value: unknown) =>
  typeof value === 'string' || typeof value === 'number' ? String(value) : undefined

const toEntry = (dto: AuditLogDto): AuditEntry => {
  const from = text(dto.before?.status) ?? text(dto.before?.role)
  const to = text(dto.after?.status) ?? text(dto.after?.role)
  return {
    id: dto.id,
    action: dto.action,
    params: {
      actor: dto.actor?.name ?? '—',
      name: text(dto.after?.name) ?? text(dto.before?.name) ?? '',
    },
    at: new Date(dto.created_at),
    reason: dto.reason ?? undefined,
    change: from && to && from !== to ? { from, to } : undefined,
  }
}

/** The latest audit entries. */
export function useAuditLog() {
  return useQuery({
    queryKey: ['audit-logs', organizationContext.get()],
    queryFn: auditLogsApi.latest,
    select: (rows) => rows.map(toEntry),
  })
}
