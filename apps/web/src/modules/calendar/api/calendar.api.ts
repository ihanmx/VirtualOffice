import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'

/**
 * The member's Google Calendar connection (docs/api/backend/07-API-REFERENCE.md): the backend
 * writes the member's sessions into an app calendar in their Google account.
 */
const connectionSchema = z
  .object({
    state: z.string(),
    account_email: z.string().nullish(),
    last_error: z.string().nullish(),
  })
  .loose()

export type CalendarConnection = z.infer<typeof connectionSchema>

export const calendarKeys = {
  connection: (organizationId: string | undefined) =>
    ['calendar', 'connection', organizationId] as const,
}

export const calendarApi = {
  connection(): Promise<CalendarConnection> {
    return ApiClient.get(organizationContext.path('/calendar'), { schema: connectionSchema })
  },
  /** Google's consent URL; the backend's callback brings the browser back to `return_path`. */
  connect(): Promise<{ authorization_url: string }> {
    return ApiClient.post(
      organizationContext.path('/calendar/connect'),
      { return_path: window.location.pathname },
      { schema: z.object({ authorization_url: z.string() }).loose() },
    )
  },
  /** Removes the app's calendar from the member's Google account. */
  disconnect(): Promise<void> {
    return ApiClient.delete(organizationContext.path('/calendar'))
  },
}
