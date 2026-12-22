import { ApiClient, organizationContext, type Paginated } from '@/services/api'
import {
  supportAccessSchema,
  type SupportAccessDecision,
  type SupportAccessGrant,
} from '@/shared/schema/supportAccess.schema'

const path = (rest = '') => organizationContext.path(`/support-access${rest}`)

/** Platform admins asking to look into this organization; its admins decide. */
export const supportAccessApi = {
  page(page: number): Promise<Paginated<SupportAccessGrant>> {
    return ApiClient.getPaginated(path(), { params: { page }, schema: supportAccessSchema })
  },
  /** Approve or deny a waiting request; revoke access that is running. */
  decide(id: string, decision: SupportAccessDecision): Promise<SupportAccessGrant> {
    return ApiClient.post(path(`/${encodeURIComponent(id)}/${decision}`), undefined, {
      schema: supportAccessSchema,
    })
  },
}
