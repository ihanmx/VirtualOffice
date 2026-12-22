import { ApiClient, type Paginated } from '@/services/api'
import { supportAccessSchema, type SupportAccessGrant } from '@/shared/schema/supportAccess.schema'

export const SUPPORT_HOURS_MAX = 72

export interface SupportAccessRequest {
  organizationId: string
  reason: string
  /** 1–72, counted from the moment the company approves. */
  hours: number
}

const schema = supportAccessSchema

export const supportAccessApi = {
  /** Every request, or one company's. */
  page(organizationId: string | null, page: number): Promise<Paginated<SupportAccessGrant>> {
    return ApiClient.getPaginated('/platform/support-access', {
      params: { organization_id: organizationId ?? undefined, page },
      schema,
    })
  },
  request({ organizationId, ...body }: SupportAccessRequest): Promise<SupportAccessGrant> {
    return ApiClient.post(
      `/platform/organizations/${encodeURIComponent(organizationId)}/support-access`,
      body,
      { schema },
    )
  },
  /** Withdraws a waiting request, or ends access that is running. */
  end(id: string): Promise<SupportAccessGrant> {
    return ApiClient.post(`/platform/support-access/${encodeURIComponent(id)}/end`, undefined, {
      schema,
    })
  },
}
