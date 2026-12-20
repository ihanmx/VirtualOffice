import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'

/** Schedules (docs/api/backend/07-API-REFERENCE.md, "Schedules and sessions"). Days: 1 = Mon … 7 = Sun. */
export const scheduleDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(['weekly', 'one_off']),
  membership: z.object({ id: z.string(), role: z.string() }).loose().nullish(),
  team: z.object({ id: z.string(), name: z.string() }).loose().nullish(),
  days: z.array(z.number()).nullish(),
  starts_on: z.string(),
  ends_on: z.string().nullish(),
  start_time: z.string(),
  end_time: z.string(),
  timezone: z.string().nullish(),
  grace_minutes: z.number().default(0),
})

export type ScheduleDto = z.infer<typeof scheduleDtoSchema>

export interface CreateScheduleRequest {
  kind: 'weekly'
  name: string
  membership_id?: string
  team_id?: string
  days: number[]
  starts_on: string
  start_time: string
  end_time: string
  timezone: string
  grace_minutes: number
}

export const schedulesKeys = { all: ['schedules'] as const }

const org = (path: string) => organizationContext.path(path)

export const schedulesApi = {
  list(): Promise<ScheduleDto[]> {
    return ApiClient.getAll(org('/schedules'), { schema: scheduleDtoSchema })
  },
  create(body: CreateScheduleRequest): Promise<ScheduleDto> {
    return ApiClient.post(org('/schedules'), body, { schema: scheduleDtoSchema })
  },
  /** Ends the schedule: sessions not started yet are removed. */
  end(id: string): Promise<void> {
    return ApiClient.delete(org(`/schedules/${encodeURIComponent(id)}`))
  },
}
