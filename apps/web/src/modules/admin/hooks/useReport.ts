import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { format, startOfMonth, startOfWeek, subDays } from 'date-fns'
import { useMemo } from 'react'
import { useAttendanceDashboard, useAttendanceSummary } from '@/modules/attendance'
import { avatarToneFor } from '@/shared/components/atoms/Avatar/avatar.utils'
import { useToday } from '@/shared/hooks/useToday'
import { reportsApi, reportsKeys } from '../api/reports.api'
import type { ReportData, ReportPeriod } from '../types/admin.types'
import { useTeamOf } from './useMembers'

/** Days covered and how the charts group them (the attendance list allows 62 days at most). */
const RANGE: Record<ReportPeriod, { days: number; bucket: (date: Date) => Date; label: string }> = {
  daily: { days: 7, bucket: (date) => date, label: 'EEE' },
  weekly: { days: 28, bucket: (date) => startOfWeek(date), label: 'MMM d' },
  monthly: { days: 62, bucket: startOfMonth, label: 'MMM' },
}

const hours = (seconds: number) => Math.round((seconds / 3600) * 10) / 10
const percent = (rate: number | null | undefined) => Math.round((rate ?? 0) * 100)

/** The Reports page: hours and punctuality per bucket, totals per member. */
export function useReport(period: ReportPeriod): ReportData & { loading: boolean } {
  const today = useToday()
  const { days, bucket, label } = RANGE[period]
  const range = useMemo(
    () => ({
      from: format(subDays(today, days - 1), 'yyyy-MM-dd'),
      to: format(today, 'yyyy-MM-dd'),
    }),
    [today, days],
  )
  const dashboard = useAttendanceDashboard(range)
  const summary = useAttendanceSummary(range)
  const teamOf = useTeamOf()

  const result = useMemo((): ReportData => {
    const groups = new Map<
      string,
      { label: string; scheduled: number; connected: number; expected: number; punctual: number }
    >()
    for (const day of dashboard.data?.days ?? []) {
      const start = bucket(new Date(`${day.date}T00:00:00`))
      const key = format(start, 'yyyy-MM-dd')
      const group = groups.get(key) ?? {
        label: format(start, label),
        scheduled: 0,
        connected: 0,
        expected: 0,
        punctual: 0,
      }
      group.scheduled += day.scheduled_seconds
      group.connected += day.connected_seconds
      group.expected += day.expected - day.excused - day.upcoming
      group.punctual += day.punctual
      groups.set(key, group)
    }
    const buckets = [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, g]) => g)

    return {
      hours: buckets.map((g) => ({
        label: g.label,
        scheduled: hours(g.scheduled),
        connected: hours(g.connected),
      })),
      punctuality: buckets.map((g) => ({
        label: g.label,
        value: g.expected > 0 ? Math.round((g.punctual / g.expected) * 100) : 0,
      })),
      members: (summary.data ?? [])
        .filter((row) => row.membership.role !== 'admin')
        .map((row) => ({
          id: row.membership.id,
          name: row.membership.name,
          tone: avatarToneFor(row.membership.name),
          role: row.membership.role === 'student' ? 'student' : 'mentor',
          team: teamOf(row.membership.id),
          sessionsAttended: row.attended,
          sessionsScheduled: row.expected,
          punctuality: percent(row.punctuality_rate),
          avgLatenessMin: Math.round(row.avg_counted_late_seconds / 60),
          connectedHours: hours(row.connected_seconds),
          scheduledHours: hours(row.scheduled_seconds),
          leftEarly: row.early_departures,
        })),
    }
  }, [dashboard.data, summary.data, bucket, label, teamOf])
  return { ...result, loading: dashboard.isLoading }
}

/** Send the daily or weekly summary email to these addresses (adds or updates recipients). */
export function useSaveEmailSchedule() {
  const queryClient = useQueryClient()
  return useMutation({
    onSettled: () => queryClient.invalidateQueries({ queryKey: reportsKeys.recipients }),
    // The dialog shows "Scheduling…", the error, and the page the success alert.
    meta: { pending: false, success: false, error: false },
    mutationFn: async ({
      frequency,
      emails,
    }: {
      frequency: 'daily' | 'weekly'
      emails: string[]
    }) => {
      const existing = await reportsApi.recipients()
      const flag = frequency === 'daily' ? { daily_summary: true } : { weekly_summary: true }
      await Promise.all(
        emails.map((email) => {
          const found = existing.find((r) => r.email.toLowerCase() === email.toLowerCase())
          return found
            ? reportsApi.updateRecipient(found.id, flag)
            : reportsApi.addRecipient({ email, ...flag })
        }),
      )
    },
  })
}

/** Everyone who gets report emails already. */
export function useReportRecipients() {
  return useQuery({ queryKey: reportsKeys.recipients, queryFn: reportsApi.recipients })
}

/** Report emails: when they go out, who gets them, and what was sent. */
export function useReportEmails() {
  const queryClient = useQueryClient()
  const recipients = useQuery({ queryKey: reportsKeys.recipients, queryFn: reportsApi.recipients })
  const settings = useQuery({ queryKey: reportsKeys.settings, queryFn: reportsApi.settings })
  const deliveries = useQuery({ queryKey: reportsKeys.deliveries, queryFn: reportsApi.deliveries })
  const saveSettings = useMutation({
    mutationFn: reportsApi.saveSettings,
    onSuccess: (data) => queryClient.setQueryData(reportsKeys.settings, data),
    meta: { pending: false, success: false, error: false },
  })
  const removeRecipient = useMutation({
    mutationFn: reportsApi.removeRecipient,
    onSettled: () => queryClient.invalidateQueries({ queryKey: reportsKeys.recipients }),
    meta: { pending: false, success: 'feedback.reports.recipientRemoved', error: false },
  })
  return { recipients, settings, deliveries, saveSettings, removeRecipient }
}
