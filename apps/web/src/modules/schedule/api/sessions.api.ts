import { z } from 'zod'
import { recordingDtoSchema } from '@/modules/recordings'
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

/** `GET /orgs/{org}/scheduled-sessions/{id}`: also the recordings of its room while it ran. */
export const sessionDetailsSchema = scheduledSessionSchema.extend({
  recordings: z.array(recordingDtoSchema).default([]),
})

export type ScheduledSessionDto = z.infer<typeof scheduledSessionSchema>
export type SessionDetailsDto = z.infer<typeof sessionDetailsSchema>

export const sessionsKeys = {
  range: (from: string, to: string) => ['scheduled-sessions', from, to] as const,
  detail: (id: string) => ['scheduled-sessions', 'detail', id] as const,
}

export const sessionsApi = {
  list(from: string, to: string): Promise<ScheduledSessionDto[]> {
    return ApiClient.getAll(organizationContext.path('/scheduled-sessions'), {
      params: { from, to },
      schema: scheduledSessionSchema,
    })
  },

  get(id: string): Promise<SessionDetailsDto> {
    return ApiClient.get(
      organizationContext.path(`/scheduled-sessions/${encodeURIComponent(id)}`),
      {
        schema: sessionDetailsSchema,
      },
    )
  },
}
