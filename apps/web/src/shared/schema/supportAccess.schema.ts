import { z } from 'zod'

const person = z.object({ name: z.string().nullish() }).loose().nullish()

/** A platform admin's request to look into one organization, answered by that organization. */
export const supportAccessSchema = z
  .object({
    id: z.string(),
    organization: z.object({ id: z.string(), name: z.string() }).loose().nullish(),
    requested_by: person,
    reason: z.string().nullish(),
    hours: z.coerce.number(),
    status: z.string(),
    decided_by: person,
    decided_at: z.string().nullish(),
    expires_at: z.string().nullish(),
    revoked_by: person,
    revoked_at: z.string().nullish(),
    created_at: z.string().nullish(),
  })
  .loose()

export type SupportAccessGrant = z.infer<typeof supportAccessSchema>

/** Platform admins withdraw and end; the organization approves, denies and revokes. */
export type SupportAccessDecision = 'withdraw' | 'end' | 'approve' | 'deny' | 'revoke'

export type SupportAccessState = 'pending' | 'running' | 'denied' | 'ended' | 'expired'

/**
 * Where a request stands now. Times win over `status`: access runs out by itself while the page
 * is open, and the API documents only the "pending" status by name.
 */
export function supportAccessState(grant: SupportAccessGrant, now: Date): SupportAccessState {
  if (grant.revoked_at) return 'ended'
  if (grant.status === 'pending') return 'pending'
  if (grant.status === 'denied' || grant.status === 'rejected') return 'denied'
  if (grant.status === 'expired') return 'expired'
  if (grant.expires_at) return new Date(grant.expires_at) > now ? 'running' : 'expired'
  return grant.status === 'approved' || grant.status === 'active' ? 'running' : 'ended'
}
