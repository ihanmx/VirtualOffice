import { useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query'
import { addDays, format } from 'date-fns'
import { useMemo } from 'react'
import type { SessionColor } from '@/shared/types/schedule'
import {
  schedulesApi,
  schedulesKeys,
  type CreateExceptionRequest,
  type ScheduleDto,
} from '../api/schedules.api'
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

/** Keys of the schedule changes, so the page can show the ones still being saved. */
const mutationKeys = {
  create: ['schedules', 'create'],
  update: ['schedules', 'update'],
  end: ['schedules', 'end'],
} as const

type CreateVariables = { values: ScheduleForm; name: string }
type UpdateVariables = { id: string; values: ScheduleForm }

function usePending<T>(mutationKey: readonly unknown[]): T[] {
  return useMutationState({
    filters: { mutationKey, status: 'pending' },
    select: (mutation) => mutation.state.variables as T,
  })
}

/** A schedule shown from what was sent, while the server hasn't answered yet. */
const fromForm = (id: string, title: string, values: ScheduleForm) => ({
  id,
  title,
  daysOfWeek: values.days,
  startTime: values.start,
  endTime: values.end,
  graceMin: values.graceMin,
})

/**
 * Weekly schedules as calendar sessions (one-off sessions do not repeat, so they are left out).
 * Schedules being added, changed or ended show at once, marked `pending`, until the server answers.
 */
export function useSchedules() {
  const query = useQuery({ queryKey: schedulesKeys.all, queryFn: schedulesApi.list })
  const creating = usePending<CreateVariables>(mutationKeys.create)
  const updating = usePending<UpdateVariables>(mutationKeys.update)
  const ending = usePending<string>(mutationKeys.end)

  const sessions = useMemo(() => {
    const saved = (query.data ?? []).filter((s) => s.kind === 'weekly').map(toSession)
    const shown = saved.map((session) => {
      const change = updating.find((u) => u.id === session.id)
      if (change)
        return { ...session, ...fromForm(session.id, session.title, change.values), pending: true }
      return ending.includes(session.id) ? { ...session, pending: true } : session
    })
    const added = creating.map(({ values, name }, i) => ({
      ...fromForm(`pending-${i}`, name, values),
      // Not known until the server answers; the page shows pending sessions under every filter.
      audience: 'students' as const,
      color: COLORS[(saved.length + i) % COLORS.length]!,
      pending: true,
    }))
    return [...shown, ...added]
  }, [query.data, creating, updating, ending])

  /** Ids of saved schedules being changed or ended (their row in the list is faded). */
  const busyIds = useMemo(
    () => new Set([...updating.map((u) => u.id), ...ending]),
    [updating, ending],
  )

  return {
    sessions,
    schedules: query.data ?? [],
    /** Schedules being added: name and times, for the list. */
    adding: creating,
    busyIds,
    isLoading: query.isLoading,
  }
}

/** A schedule as the dialog's form values (to edit it). */
export function toScheduleForm(dto: ScheduleDto): ScheduleForm {
  return {
    target: dto.membership ? `member:${dto.membership.id}` : dto.team ? `team:${dto.team.id}` : '',
    start: hhmm(dto.start_time),
    end: hhmm(dto.end_time),
    graceMin: dto.grace_minutes,
    timezone: dto.timezone ?? '',
    days: (dto.days ?? []).map(toCalendarDay),
  }
}

/** Change a schedule (future sessions are regenerated) or end it. */
export function useScheduleActions() {
  const queryClient = useQueryClient()
  const onSettled = () => queryClient.invalidateQueries({ queryKey: schedulesKeys.all })
  const update = useMutation({
    mutationKey: mutationKeys.update,
    mutationFn: ({ id, values }: { id: string; values: ScheduleForm }) =>
      schedulesApi.update(id, {
        days: values.days.map(toApiDay),
        start_time: values.start,
        end_time: values.end,
        timezone: values.timezone,
        grace_minutes: values.graceMin,
      }),
    onSettled,
    // The calendar shows the session pulsing with "Saving…" meanwhile.
    meta: { pending: false, success: 'feedback.schedules.updated' },
  })
  const end = useMutation({
    mutationKey: mutationKeys.end,
    mutationFn: schedulesApi.end,
    onSettled,
    meta: { pending: false, success: 'feedback.schedules.ended' },
  })
  return { update, end }
}

/** Holidays, leave and absences from today to the next 90 days. */
export function useScheduleExceptions(today: Date) {
  const queryClient = useQueryClient()
  const from = format(today, 'yyyy-MM-dd')
  const to = format(addDays(today, 90), 'yyyy-MM-dd')
  const query = useQuery({
    queryKey: [...schedulesKeys.exceptions, from],
    queryFn: () => schedulesApi.exceptions({ from, to }),
  })
  const onSettled = () => queryClient.invalidateQueries({ queryKey: schedulesKeys.exceptions })
  const add = useMutation({
    mutationFn: (body: CreateExceptionRequest) => schedulesApi.addException(body),
    onSettled,
    meta: { pending: false, success: 'feedback.schedules.exceptionAdded' },
  })
  const remove = useMutation({
    mutationFn: schedulesApi.removeException,
    onSettled,
    meta: { pending: false, success: 'feedback.schedules.exceptionRemoved' },
  })
  return { query, add, remove }
}

/** `target` is "team:<id>" or "member:<id>"; `name` is the target's label. */
export function useCreateSchedule() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: mutationKeys.create,
    mutationFn: ({ values, name }: CreateVariables) => {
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
    meta: { pending: false, success: 'feedback.schedules.created' },
  })
}
