import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { AsyncContent, ConfirmDialog, PageHeader } from '@/shared/components/molecules'
import { TeamCard } from '../components/TeamCard'
import { TeamDialog } from '../components/TeamDialog'
import { useTeamsPage } from '../hooks/useTeamsPage'
import type { TeamForm } from '../schema/team.schema'
import type { Team } from '../types/admin.types'
import { teamChange } from '../utils/teams'

/** The open dialog: a new team (no `teamId`) or an existing one, with the values to show. */
interface Editing {
  teamId?: string
  values: TeamForm
  failure?: Error
}

const NEW_TEAM: Editing = { values: { name: '', memberIds: [] } }

/**
 * Teams: who learns with which mentor. Students see the mentors of their teams, and schedules can
 * be set for a whole team. Same look and feedback as Rooms.
 */
export function TeamsPage() {
  const { t } = useTranslation()
  const { teams, people, cards, isPending, error, refetch, create, update, remove } = useTeamsPage()
  const [editing, setEditing] = useState<Editing | null>(null)
  const [deleting, setDeleting] = useState<Team | null>(null)

  const onEdit = (team: Team) =>
    setEditing({
      teamId: team.id,
      values: { name: team.name, memberIds: team.members.map((m) => m.id) },
    })

  const onSave = (values: TeamForm) => {
    const teamId = editing?.teamId
    setEditing(null)
    // Open the dialog again with what was typed, unless another one was opened meanwhile.
    const onError = (failure: Error) =>
      setEditing((current) => current ?? { teamId, values, failure })
    if (!teamId) {
      create.mutate(values, { onError })
      return
    }
    const team = teams.find((item) => item.id === teamId)
    const change = team && teamChange(team, values)
    if (change) update.mutate({ id: teamId, change }, { onError })
  }

  const newTeamButton = (
    <Button size="md" className="px-4" disabled={isPending} onClick={() => setEditing(NEW_TEAM)}>
      <Plus aria-hidden="true" />
      {t('admin.teams.new')}
    </Button>
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nav.teams')}
        subtitle={t('admin.teams.subtitle')}
        actions={cards.length > 0 && newTeamButton}
      />

      <AsyncContent
        isPending={isPending}
        isError={!!error}
        onRetry={refetch}
        loadingLabel={t('admin.teams.loading')}
        skeleton="cards"
        errorMessage={error?.message ?? t('admin.teams.loadFailed')}
      >
        {cards.length ? (
          <ul
            aria-label={t('admin.nav.teams')}
            className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
          >
            {cards.map(({ team, pending }) => (
              <li key={team.id}>
                <TeamCard team={team} pending={pending} onEdit={onEdit} onDelete={setDeleting} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-5 rounded-24 bg-surface px-6 py-16 text-center">
            <p className="max-w-120 text-body-2 text-fg-slate">{t('admin.teams.empty')}</p>
            {newTeamButton}
          </div>
        )}
      </AsyncContent>

      {editing && (
        <TeamDialog
          mode={editing.teamId ? 'edit' : 'create'}
          initial={editing.values}
          failure={editing.failure}
          people={people}
          takenNames={teams.filter((team) => team.id !== editing.teamId).map((team) => team.name)}
          onClose={() => setEditing(null)}
          onSave={onSave}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        tone="danger"
        title={t('admin.teams.deleteDialog.title', { name: deleting?.name ?? '' })}
        description={t('admin.teams.deleteDialog.description')}
        confirmLabel={t('admin.teams.deleteDialog.confirm')}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
      />
    </div>
  )
}
