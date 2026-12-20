import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSession } from '@/modules/auth'
import { Button } from '@/shared/components/atoms'
import { Alert, PageHeader, SegmentedControl } from '@/shared/components/molecules'
import { WeekCalendar } from '@/shared/components/organisms'
import { NewScheduleDialog } from '../components/NewScheduleDialog'
import { useCreateSchedule, useSchedules } from '../hooks/useSchedules'
import type { ScheduleAudience } from '../types/admin.types'

type AudienceFilter = 'everyone' | ScheduleAudience

/** Schedules — source: docs/ui/02-admin-dashboard/Schedules(-1).png. Weekly schedules from the API. */
export function SchedulesPage() {
  const { t } = useTranslation()
  const { organization } = useSession()
  const { sessions } = useSchedules()
  const create = useCreateSchedule()
  const [audience, setAudience] = useState<AudienceFilter>('everyone')
  const [creating, setCreating] = useState(false)

  const visible = useMemo(
    () => sessions.filter((s) => audience === 'everyone' || s.audience === audience),
    [sessions, audience],
  )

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
        <Button className="px-4" onClick={() => setCreating(true)}>
          <Plus aria-hidden="true" />
          {t('admin.schedules.new')}
        </Button>
      </div>

      {create.isError && <Alert tone="error">{create.error.message}</Alert>}

      {/* Holidays are dated exceptions, not weekly blocks: the calendar shows none. */}
      <WeekCalendar sessions={visible} closures={[]} />

      <NewScheduleDialog
        open={creating}
        onOpenChange={setCreating}
        onCreate={(values, name) => create.mutate({ values, name })}
      />
    </div>
  )
}
