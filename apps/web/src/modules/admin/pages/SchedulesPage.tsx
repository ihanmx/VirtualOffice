import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { Button } from '@/shared/components/atoms'
import {
  Alert,
  ConfirmDialog,
  PageHeader,
  Panel,
  SegmentedControl,
} from '@/shared/components/molecules'
import { WeekCalendar } from '@/shared/components/organisms'
import { useToday } from '@/shared/hooks/useToday'
import { cn } from '@/shared/utils/cn'
import { formatClockRange, weekdayShort } from '@/shared/utils/dates'
import type { ScheduleDto } from '../api/schedules.api'
import { NewScheduleDialog } from '../components/NewScheduleDialog'
import { ScheduleExceptionDialog } from '../components/ScheduleExceptionDialog'
import {
  toCalendarDay,
  toScheduleForm,
  useCreateSchedule,
  useScheduleActions,
  useScheduleExceptions,
  useSchedules,
} from '../hooks/useSchedules'
import type { ScheduleAudience } from '../types/admin.types'

type AudienceFilter = 'everyone' | ScheduleAudience

const rowClass =
  'flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle py-3 last:border-b-0'

/**
 * Schedules — source: docs/ui/02-admin-dashboard/Schedules(-1).png. Weekly schedules from the API;
 * below the calendar, every schedule (edit, end) and the holidays, leave and absences ahead.
 */
export function SchedulesPage() {
  const { t, i18n } = useTranslation()
  const { organization } = useSession()
  const { sessions, schedules, adding, busyIds } = useSchedules()
  const create = useCreateSchedule()
  const { update, end } = useScheduleActions()
  const exceptions = useScheduleExceptions(useToday())
  const [audience, setAudience] = useState<AudienceFilter>('everyone')
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<ScheduleDto | null>(null)
  const [ending, setEnding] = useState<ScheduleDto | null>(null)
  const [addingException, setAddingException] = useState(false)

  const visible = useMemo(
    () => sessions.filter((s) => s.pending || audience === 'everyone' || s.audience === audience),
    [sessions, audience],
  )
  const failed =
    create.error ?? update.error ?? end.error ?? exceptions.add.error ?? exceptions.remove.error
  const day = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(i18n.language)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nav.schedules')}
        subtitle={t('admin.schedules.subtitle', { timezone: organization?.timezone ?? 'UTC' })}
      />

      <div className="flex flex-wrap items-center gap-6">
        <SegmentedControl
          label={t('admin.schedules.audience')}
          value={audience}
          onChange={setAudience}
          className="p-2"
          options={[
            { value: 'everyone', label: t('admin.schedules.everyone') },
            { value: 'mentors', label: t('admin.schedules.targets.mentors') },
            { value: 'students', label: t('admin.schedules.students') },
          ]}
        />
        <Button size="md" className="px-4" onClick={() => setCreating(true)}>
          <Plus aria-hidden="true" />
          {t('admin.schedules.new')}
        </Button>
      </div>

      {failed && <Alert tone="error">{failed.message}</Alert>}

      <WeekCalendar
        sessions={visible}
        closures={[]}
        onSessionClick={(id) => setEditing(schedules.find((s) => s.id === id) ?? null)}
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title={<span className="text-body-1">{t('admin.schedules.all')}</span>}>
          {schedules.length === 0 && adding.length === 0 ? (
            <p className="text-body-3 text-fg-muted">{t('admin.schedules.none')}</p>
          ) : (
            <ul>
              {schedules.map((schedule) => (
                <li
                  key={schedule.id}
                  className={cn(rowClass, busyIds.has(schedule.id) && 'animate-pulse opacity-60')}
                  aria-busy={busyIds.has(schedule.id) || undefined}
                >
                  <div className="min-w-0">
                    <p className="text-body-3 font-semibold text-fg-default">{schedule.name}</p>
                    <p className="text-body-4 text-fg-muted">
                      {[
                        (schedule.days ?? [])
                          .map((d) => weekdayShort(toCalendarDay(d), i18n.language))
                          .join(' '),
                        formatClockRange(
                          schedule.start_time.slice(0, 5),
                          schedule.end_time.slice(0, 5),
                          i18n.language,
                        ),
                        schedule.team?.name,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  {busyIds.has(schedule.id) ? (
                    <span className="text-body-4 text-fg-slate">{t('schedule.saving')}</span>
                  ) : (
                    <div className="flex gap-2">
                      {schedule.kind === 'weekly' && (
                        <Button
                          variant="neutral"
                          size="md"
                          className="border-line-strong px-4"
                          onClick={() => setEditing(schedule)}
                        >
                          {t('admin.schedules.editShort')}
                        </Button>
                      )}
                      <Button
                        variant="neutral"
                        size="md"
                        className="border-line-strong px-4"
                        onClick={() => setEnding(schedule)}
                      >
                        {t('admin.schedules.endSchedule')}
                      </Button>
                    </div>
                  )}
                </li>
              ))}
              {adding.map(({ name, values }, i) => (
                <li
                  key={`adding-${i}`}
                  aria-busy
                  className={cn(rowClass, 'animate-pulse opacity-60')}
                >
                  <div className="min-w-0">
                    <p className="text-body-3 font-semibold text-fg-default">{name}</p>
                    <p className="text-body-4 text-fg-muted">
                      {[
                        values.days.map((d) => weekdayShort(d, i18n.language)).join(' '),
                        formatClockRange(values.start, values.end, i18n.language),
                      ].join(' · ')}
                    </p>
                  </div>
                  <span className="text-body-4 text-fg-slate">{t('schedule.saving')}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title={<span className="text-body-1">{t('admin.schedules.exceptions.title')}</span>}
          action={
            <Button size="md" className="px-4" onClick={() => setAddingException(true)}>
              <Plus aria-hidden="true" />
              {t('admin.schedules.exceptions.add')}
            </Button>
          }
        >
          {(exceptions.query.data ?? []).length === 0 ? (
            <p className="text-body-3 text-fg-muted">{t('admin.schedules.exceptions.none')}</p>
          ) : (
            <ul>
              {(exceptions.query.data ?? []).map((item) => (
                <li
                  key={item.id}
                  className={cn(
                    rowClass,
                    exceptions.remove.isPending &&
                      exceptions.remove.variables === item.id &&
                      'animate-pulse opacity-60',
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-body-3 font-semibold text-fg-default">
                      {t(`admin.schedules.exceptions.kinds.${item.kind}`)}
                      {item.membership?.user?.name && ` · ${item.membership.user.name}`}
                    </p>
                    <p className="text-body-4 text-fg-muted">
                      {[
                        item.ends_on && item.ends_on !== item.starts_on
                          ? `${day(item.starts_on)} – ${day(item.ends_on)}`
                          : day(item.starts_on),
                        item.reason,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <Button
                    variant="neutral"
                    size="md"
                    className="border-line-strong px-4"
                    disabled={exceptions.remove.isPending}
                    onClick={() => exceptions.remove.mutate(item.id)}
                  >
                    {t('admin.schedules.exceptions.remove')}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <NewScheduleDialog
        open={creating}
        onOpenChange={setCreating}
        onCreate={(values, name) => create.mutate({ values, name })}
      />
      {editing && (
        <NewScheduleDialog
          key={editing.id}
          open
          initial={toScheduleForm(editing)}
          onOpenChange={(open) => !open && setEditing(null)}
          onCreate={(values) => update.mutate({ id: editing.id, values })}
          onDelete={() => setEnding(editing)}
        />
      )}
      {addingException && (
        <ScheduleExceptionDialog
          saving={exceptions.add.isPending}
          onClose={() => setAddingException(false)}
          onSave={(body) =>
            exceptions.add.mutate(body, { onSuccess: () => setAddingException(false) })
          }
        />
      )}
      <ConfirmDialog
        open={ending !== null}
        onOpenChange={(open) => !open && setEnding(null)}
        tone="danger"
        title={t('admin.schedules.endDialog.title', { name: ending?.name ?? '' })}
        description={t('admin.schedules.endDialog.description')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('admin.schedules.endSchedule')}
        onConfirm={() => ending && end.mutate(ending.id)}
      />
    </div>
  )
}
