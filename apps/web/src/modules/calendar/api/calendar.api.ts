import { z } from 'zod'
import { ApiClient } from '@/services/api'

/** docs/api/calendar-contract.md: the user's private calendar subscription feed. */
const feedSchema = z.object({ url: z.url() })

export const calendarKeys = {
  feed: (organizationId: string | undefined) => ['calendar', 'feed', organizationId] as const,
}

export const calendarApi = {
  feed(): Promise<{ url: string }> {
    return ApiClient.get('/calendar/feed', { schema: feedSchema })
  },
  /** New secret link; the old one stops working. */
  reset(): Promise<{ url: string }> {
    return ApiClient.post('/calendar/feed/reset', undefined, { schema: feedSchema })
  },
  /** The .ics file itself (public URL, the token is the credential). */
  async download(url: string): Promise<Blob> {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Calendar feed: ${response.status}`)
    return response.blob()
  },
}
