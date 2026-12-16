import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SegmentedControl } from '@/shared/components/molecules'
import { useToday } from '@/shared/hooks/useToday'
import { formatLongDate, greetingKey } from '@/shared/utils/greeting'
import { AttendanceByDate } from '../components/AttendanceByDate'
import { LiveOfficePanel } from '../components/LiveOfficePanel'
import { OverviewStats } from '../components/OverviewStats'
import { PunctualityPanel } from '../components/PunctualityPanel'
import { ReviewQueue } from '../components/ReviewQueue'
import { TeamsComparedPanel } from '../components/TeamsComparedPanel'
import type { TeamFilter } from '../types/admin.types'
import { TEAM_FILTERS } from '../utils/admin.constants'
import { adminMock } from '../utils/admin.mock'

/** Admin overview — source: docs/ui/02-admin-dashboard/Admin (overview).png. Mock data (UI only). */
export function AdminOverviewPage() {
  const { t, i18n } = useTranslation()
  const [team, setTeam] = useState<TeamFilter>('all')
  const today = useToday()
  const stats = adminMock.stats[team]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-h4 font-bold text-fg-default lg:text-h3">
            {t(greetingKey(today), { name: adminMock.greetingName })}
          </h2>
          <p className="mt-2 text-body-1 text-fg-slate">
            {formatLongDate(today, i18n.language)} ·{' '}
            {t('admin.overview.expected', { count: stats.expected })}
          </p>
        </div>
        <SegmentedControl
          label={t('admin.overview.teamFilter')}
          value={team}
          onChange={setTeam}
          options={TEAM_FILTERS.map((value) => ({ value, label: t(`admin.teams.${value}`) }))}
          className="w-full p-2 sm:w-auto"
        />
      </div>

      <OverviewStats stats={stats} />
      <AttendanceByDate />

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <PunctualityPanel />
        <ReviewQueue />
        <LiveOfficePanel />
        <TeamsComparedPanel />
      </div>
    </div>
  )
}
