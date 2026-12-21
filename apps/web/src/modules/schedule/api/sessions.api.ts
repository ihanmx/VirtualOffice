import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'

/** `GET /orgs/{org}/scheduled-sessions?from&to`: expected sessions (own; mentors also their students'). */
export const scheduledSessionSchema = z.object({
  id: z.string(),
  schedule_id: z.string(),
  membership: z.object({ id: z.string(), role: z.string() }).loose(),
  room: z.object({ id: z.string(), name: z.string() }).loose().nullish(),
  local_date: z.string(),
  starts_at: z.string(),
  ends_at: z.string(),
  timezone: z.string().nullish(),
  policy: z
    .object({
      name: z.string().nullish(),
      start_time: z.string().nullish(),
      end_time: z.string().nullish(),
      grace_minutes: z.number().nullish(),
    })
    .loose()
    .nullish(),
  state: z.enum(['scheduled', 'excused', 'cancelled']),
})

export type ScheduledSessionDto = z.infer<typeof scheduledSessionSchema>

export const sessionsKeys = {
  range: (from: string, to: string) => ['scheduled-sessions', from, to] as const,
}

export const sessionsApi = {
  list(from: string, to: string): Promise<ScheduledSessionDto[]> {
    return ApiClient.getAll(organizationContext.path('/scheduled-sessions'), {
      params: { from, to },
      schema: scheduledSessionSchema,
    })
  },
}
