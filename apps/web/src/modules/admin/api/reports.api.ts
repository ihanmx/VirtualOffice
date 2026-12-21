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

/** When report emails go out: daily at `send_time`, weekly on `weekly_day` (1 = Monday). */
const reportSettingsSchema = z.object({ send_time: z.string(), weekly_day: z.number() }).loose()
export type ReportSettings = z.infer<typeof reportSettingsSchema>

/** One sent (or failed) report email. */
const deliverySchema = z
  .object({
    id: z.union([z.string(), z.number()]).transform(String),
    kind: z.string().nullish(),
    status: z.string().nullish(),
    email: z.string().nullish(),
    recipient: z.object({ email: z.string().nullish() }).loose().nullish(),
    error: z.string().nullish(),
    sent_at: z.string().nullish(),
    created_at: z.string().nullish(),
  })
  .loose()
export type ReportDelivery = z.infer<typeof deliverySchema>

export const reportsKeys = {
  recipients: ['reports', 'recipients'] as const,
  settings: ['reports', 'settings'] as const,
  deliveries: ['reports', 'deliveries'] as const,
}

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
  async removeRecipient(id: string): Promise<void> {
    await ApiClient.delete(org(`/report-recipients/${encodeURIComponent(id)}`))
  },
  settings(): Promise<ReportSettings> {
    return ApiClient.get(org('/report-settings'), { schema: reportSettingsSchema })
  },
  saveSettings(body: ReportSettings): Promise<ReportSettings> {
    return ApiClient.put(org('/report-settings'), body, { schema: reportSettingsSchema })
  },
  /** The latest page of sent report emails. */
  async deliveries(): Promise<ReportDelivery[]> {
    return (await ApiClient.getPaginated(org('/report-deliveries'), { schema: deliverySchema }))
      .items
  },
}
