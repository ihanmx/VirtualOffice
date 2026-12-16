import { z } from 'zod'

export const SCHEDULE_TARGETS = ['frontend', 'backend', 'uiux', 'mentors'] as const
export const GRACE_LIMITS = { min: 0, max: 60, step: 5 } as const

const time = z.string().regex(/^\d{2}:\d{2}$/, { error: 'admin.schedules.errors.time' })

/** New weekly schedule (UI only). Messages are i18n keys. */
export const scheduleSchema = z
  .object({
    target: z.string().refine((value) => (SCHEDULE_TARGETS as readonly string[]).includes(value), {
      error: 'admin.schedules.errors.target',
    }),
    start: time,
    end: time,
    graceMin: z.number().int().min(GRACE_LIMITS.min).max(GRACE_LIMITS.max),
    timezone: z.string().min(1, { error: 'admin.schedules.errors.timezone' }),
    days: z.array(z.number().int().min(0).max(6)).min(1, { error: 'admin.schedules.errors.days' }),
  })
  .refine((data) => data.end > data.start, {
    path: ['end'],
    error: 'admin.schedules.errors.endAfterStart',
  })

export type ScheduleForm = z.infer<typeof scheduleSchema>
