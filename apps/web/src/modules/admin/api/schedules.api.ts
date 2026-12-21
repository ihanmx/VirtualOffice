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

/** Same fields as create, all optional; the target (member/team) can't change. */
export type UpdateScheduleRequest = Partial<
  Omit<CreateScheduleRequest, 'kind' | 'membership_id' | 'team_id'>
>

/** Leave or absence for one member, or an organization-wide holiday (whole days). */
export const scheduleExceptionSchema = z
  .object({
    id: z.string(),
    kind: z.enum(['holiday', 'leave', 'absence']),
    membership: z
      .object({ id: z.string(), user: z.object({ name: z.string() }).loose().nullish() })
      .loose()
      .nullish(),
    starts_on: z.string(),
    ends_on: z.string().nullish(),
    reason: z.string().nullish(),
  })
  .loose()
export type ScheduleExceptionDto = z.infer<typeof scheduleExceptionSchema>

export interface CreateExceptionRequest {
  kind: ScheduleExceptionDto['kind']
  membership_id: string | null
  starts_on: string
  ends_on: string
  reason: string | null
}

export const schedulesKeys = {
  all: ['schedules'] as const,
  exceptions: ['schedules', 'exceptions'] as const,
}

const org = (path: string) => organizationContext.path(path)

export const schedulesApi = {
  list(): Promise<ScheduleDto[]> {
    return ApiClient.getAll(org('/schedules'), { schema: scheduleDtoSchema })
  },
  create(body: CreateScheduleRequest): Promise<ScheduleDto> {
    return ApiClient.post(org('/schedules'), body, { schema: scheduleDtoSchema })
  },
  /** Change a schedule; future sessions are regenerated. */
  update(id: string, body: UpdateScheduleRequest): Promise<ScheduleDto> {
    return ApiClient.put(org(`/schedules/${encodeURIComponent(id)}`), body, {
      schema: scheduleDtoSchema,
    })
  },
  exceptions(range: { from: string; to: string }): Promise<ScheduleExceptionDto[]> {
    return ApiClient.getAll(org('/schedule-exceptions'), {
      schema: scheduleExceptionSchema,
      params: range,
    })
  },
  addException(body: CreateExceptionRequest): Promise<ScheduleExceptionDto> {
    return ApiClient.post(org('/schedule-exceptions'), body, { schema: scheduleExceptionSchema })
  },
  removeException(id: string): Promise<void> {
    return ApiClient.delete(org(`/schedule-exceptions/${encodeURIComponent(id)}`))
  },
  /** Ends the schedule: sessions not started yet are removed. */
  end(id: string): Promise<void> {
    return ApiClient.delete(org(`/schedules/${encodeURIComponent(id)}`))
  },
}
