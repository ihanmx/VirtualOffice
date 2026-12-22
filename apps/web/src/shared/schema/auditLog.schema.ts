import { z } from 'zod'
import type { AuditEntry } from '../types/audit'

/** An audit log row, the same for one organization and for the whole platform. */
export const auditLogDtoSchema = z
  .object({
    id: z.string(),
    /** e.g. "schedule.deleted", "access_link.created". */
    action: z.string(),
    actor: z.object({ name: z.string() }).loose().nullish(),
    organization: z.object({ name: z.string() }).loose().nullish().catch(null),
    target_type: z.string().nullish(),
    before: z.record(z.string(), z.unknown()).nullish().catch(null),
    after: z.record(z.string(), z.unknown()).nullish().catch(null),
    reason: z.string().nullish(),
    created_at: z.string(),
  })
  .loose()

export type AuditLogDto = z.infer<typeof auditLogDtoSchema>

const text = (value: unknown) =>
  typeof value === 'string' || typeof value === 'number' ? String(value) : undefined

export function toAuditEntry(dto: AuditLogDto): AuditEntry {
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
    organization: dto.organization?.name,
    change: from && to && from !== to ? { from, to } : undefined,
  }
}
