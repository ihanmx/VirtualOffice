import { useTranslation } from 'react-i18next'
import { ProgressBar } from '@/shared/components/atoms'
import { Panel } from '@/shared/components/molecules'
import { useTeamsCompared } from '../../hooks/useOverview'

/** Punctuality per team this week (mock) + the connected-time disclaimer. */
export function TeamsComparedPanel() {
  const teamsCompared = useTeamsCompared()
  const { t } = useTranslation()

  return (
    <Panel
      title={t('admin.overview.teams.title')}
      action={
        <span className="text-body-4 text-fg-muted">{t('admin.overview.teams.thisWeek')}</span>
      }
      className="h-full"
    >
      <ul className="flex flex-col gap-6">
        {teamsCompared.map((team) => (
          <li key={team.team}>
            <p className="flex items-baseline gap-3 text-body-3 text-fg-default">
              <span className="flex-1">{team.team}</span>
              <span>{team.punctual}%</span>
              <span className="text-body-4 text-fg-muted">
                {t('admin.overview.teams.punctual')}
              </span>
            </p>
            <ProgressBar
              value={team.punctual}
              label={team.team}
              fillClassName={team.color}
              trackClassName="bg-brand-night"
              className="mt-2"
            />
          </li>
        ))}
      </ul>
      <p className="mt-6 rounded-24 bg-background p-4 text-body-3 text-fg-muted">
        {t('admin.overview.teams.note')}
      </p>
    </Panel>
  )
}
