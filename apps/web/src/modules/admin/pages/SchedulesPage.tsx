import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { SegmentedControl } from '@/shared/components/molecules'
import { WeekCalendar } from '@/shared/components/organisms'
import type { SessionColor } from '@/shared/types/schedule'
import { NewScheduleDialog } from '../components/NewScheduleDialog'
import type { ScheduleForm } from '../schema/schedule.schema'
import type { ScheduleAudience, ScheduleSession } from '../types/admin.types'
import { ORGANIZATION_TIMEZONE, scheduleClosures, scheduleSessions } from '../utils/schedules.mock'

type AudienceFilter = 'everyone' | ScheduleAudience

const TARGET_COLORS: Record<ScheduleForm['target'], SessionColor> = {
  frontend: 'purple',
  backend: 'blue',
  uiux: 'teal',
  mentors: 'pink',
}

/** Schedules — source: docs/ui/02-admin-dashboard/Schedules(-1).png. Weekly recurring sessions (mock). */
export function SchedulesPage() {
  const { t } = useTranslation()
  const [sessions, setSessions] = useState(scheduleSessions)
  const [audience, setAudience] = useState<AudienceFilter>('everyone')
  const [creating, setCreating] = useState(false)

  const visible = useMemo(
    () => sessions.filter((s) => audience === 'everyone' || s.audience === audience),
    [sessions, audience],
  )

  // TODO(api): create the schedule on the server (changes apply forward only).
  const create = (values: ScheduleForm) => {
    const session: ScheduleSession = {
      id: crypto.randomUUID(),
      title: t(`admin.schedules.targets.${values.target}`),
      audience: values.target === 'mentors' ? 'mentors' : 'students',
      daysOfWeek: values.days,
      startTime: values.start,
      endTime: values.end,
      graceMin: values.graceMin,
      color: TARGET_COLORS[values.target] ?? 'amber',
    }
    setSessions((current) => [...current, session])
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-h4 font-bold text-fg-default lg:text-h3">{t('admin.nav.schedules')}</h2>
        <p className="mt-2 text-body-1 text-fg-slate">
          {t('admin.schedules.subtitle', { timezone: ORGANIZATION_TIMEZONE })}
        </p>
      </div>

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
        <Button className="px-4" onClick={() => setCreating(true)}>
          <Plus aria-hidden="true" />
          {t('admin.schedules.new')}
        </Button>
      </div>

      <WeekCalendar sessions={visible} closures={scheduleClosures} />

      <NewScheduleDialog open={creating} onOpenChange={setCreating} onCreate={create} />
    </div>
  )
}
