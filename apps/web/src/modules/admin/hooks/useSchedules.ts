import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { useMemo } from 'react'
import type { SessionColor } from '@/shared/types/schedule'
import { schedulesApi, schedulesKeys, type ScheduleDto } from '../api/schedules.api'
import type { ScheduleForm } from '../schema/schedule.schema'
import type { ScheduleSession } from '../types/admin.types'

const COLORS: SessionColor[] = ['purple', 'blue', 'teal', 'pink', 'amber']

/** Backend weekday (1 = Monday … 7 = Sunday) ↔ calendar weekday (0 = Sunday … 6 = Saturday). */
export const toCalendarDay = (day: number) => day % 7
export const toApiDay = (day: number) => (day === 0 ? 7 : day)

const hhmm = (time: string) => time.slice(0, 5)

function toSession(dto: ScheduleDto, index: number): ScheduleSession {
  return {
    id: dto.id,
    title: dto.name,
    audience: dto.membership?.role === 'mentor' ? 'mentors' : 'students',
    daysOfWeek: (dto.days ?? []).map(toCalendarDay),
    startTime: hhmm(dto.start_time),
    endTime: hhmm(dto.end_time),
    graceMin: dto.grace_minutes,
    color: COLORS[index % COLORS.length]!,
  }
}

/** Weekly schedules as calendar sessions (one-off sessions do not repeat, so they are left out). */
export function useSchedules() {
  const query = useQuery({ queryKey: schedulesKeys.all, queryFn: schedulesApi.list })
  const sessions = useMemo(
    () => (query.data ?? []).filter((s) => s.kind === 'weekly').map(toSession),
    [query.data],
  )
  return { sessions, isLoading: query.isLoading }
}

/** `target` is "team:<id>" or "member:<id>"; `name` is the target's label. */
export function useCreateSchedule() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ values, name }: { values: ScheduleForm; name: string }) => {
      const [kind, id] = values.target.split(':')
      return schedulesApi.create({
        kind: 'weekly',
        name,
        ...(kind === 'team' ? { team_id: id } : { membership_id: id }),
        days: values.days.map(toApiDay),
        starts_on: format(new Date(), 'yyyy-MM-dd'),
        start_time: values.start,
        end_time: values.end,
        timezone: values.timezone,
        grace_minutes: values.graceMin,
      })
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: schedulesKeys.all }),
  })
}
