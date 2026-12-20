import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'

/** Report emails (docs/api/backend/07-API-REFERENCE.md, report settings / recipients). */
const recipientSchema = z.object({
  id: z.string(),
  email: z.string(),
  daily_summary: z.boolean().optional(),
  weekly_summary: z.boolean().optional(),
  alerts: z.boolean().optional(),
})

export type ReportRecipient = z.infer<typeof recipientSchema>

const org = (path: string) => organizationContext.path(path)

export const reportsApi = {
  recipients(): Promise<ReportRecipient[]> {
    return ApiClient.getAll(org('/report-recipients'), { schema: recipientSchema })
  },
  addRecipient(body: Omit<ReportRecipient, 'id'>): Promise<ReportRecipient> {
    return ApiClient.post(org('/report-recipients'), body, { schema: recipientSchema })
  },
  updateRecipient(
    id: string,
    body: Partial<Omit<ReportRecipient, 'id'>>,
  ): Promise<ReportRecipient> {
    return ApiClient.put(org(`/report-recipients/${encodeURIComponent(id)}`), body, {
      schema: recipientSchema,
    })
  },
}
