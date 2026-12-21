import { useSession } from '@/modules/auth'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeader, PageSkeleton, SegmentedControl } from '@/shared/components/molecules'
import { useToday } from '@/shared/hooks/useToday'
import { formatLongDate, greetingKey } from '@/shared/utils/greeting'
import { AttendanceByDate } from '../components/AttendanceByDate'
import { LiveOfficePanel } from '../components/LiveOfficePanel'
import { OverviewStats } from '../components/OverviewStats'
import { PunctualityPanel } from '../components/PunctualityPanel'
import { ReviewQueue } from '../components/ReviewQueue'
import { TeamsComparedPanel } from '../components/TeamsComparedPanel'
import type { TeamFilter } from '../types/admin.types'
import { useTeamFilterOptions } from '../hooks/useMembers'
import { useOverviewStats } from '../hooks/useOverview'

/** Admin overview — source: docs/ui/02-admin-dashboard/Admin (overview).png. Data: the attendance dashboard, presence and review requests. */
export function AdminOverviewPage() {
  const { firstName } = useSession()
  const { t, i18n } = useTranslation()
  const [team, setTeam] = useState<TeamFilter>('all')
  const today = useToday()
  const teamOptions = useTeamFilterOptions()
  const stats = useOverviewStats(team)

  if (stats.loading) return <PageSkeleton header layout="dashboard" />

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        className="items-center"
        title={t(greetingKey(today), { name: firstName })}
        subtitle={`${formatLongDate(today, i18n.language)} · ${t('admin.overview.expected', { count: stats.expected })}`}
        actions={
          <SegmentedControl
            label={t('admin.overview.teamFilter')}
            value={team}
            onChange={setTeam}
            options={teamOptions}
            className="w-full p-2 sm:w-auto"
          />
        }
      />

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
