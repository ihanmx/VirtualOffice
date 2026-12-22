import { Pencil, Trash2, UsersRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import {
  AvatarGroup,
  PendingCard,
  StatusBadge,
  type PendingState,
} from '@/shared/components/molecules'
import type { Team } from '../../types/admin.types'

export interface TeamCardProps {
  team: Team
  onEdit: (team: Team) => void
  onDelete: (team: Team) => void
  pending?: PendingState
}

/** Team tile: name, who is in it, edit / delete. Warns when students have no mentor. */
export function TeamCard({ team, onEdit, onDelete, pending }: TeamCardProps) {
  const { t } = useTranslation()
  const mentors = team.members.filter((m) => m.role === 'mentor').length
  const students = team.members.filter((m) => m.role === 'student').length
  const count = t('admin.teams.members', { count: team.members.length })

  return (
    <PendingCard pending={pending} className="flex h-full flex-col p-5">
      <span className="flex size-10 items-center justify-center rounded-12 bg-surface-sunken text-fg-link">
        <UsersRound aria-hidden="true" className="size-5" />
      </span>
      <h3 className="mt-4 text-body-1 font-semibold break-words text-fg-default">{team.name}</h3>
      <div className="mt-2 flex min-h-8 flex-wrap items-center gap-2.5">
        <span className="text-body-3 text-fg-slate">{count}</span>
        <AvatarGroup
          people={team.members}
          label={`${count}: ${team.members.map((m) => m.name).join(', ')}`}
        />
      </div>
      <div className="mt-2 flex min-h-7 flex-wrap items-center gap-2.5 text-body-4 text-fg-slate">
        <span>
          {t('admin.teams.mentors', { count: mentors })} ·{' '}
          {t('admin.teams.students', { count: students })}
        </span>
        {students > 0 && mentors === 0 && (
          <StatusBadge tone="warning">{t('admin.teams.noMentor')}</StatusBadge>
        )}
      </div>
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Button
          variant="neutral"
          size="md"
          className="border-line-strong px-4 text-fg-default"
          disabled={!!pending}
          aria-label={t('admin.teams.editNamed', { name: team.name })}
          onClick={() => onEdit(team)}
        >
          <Pencil aria-hidden="true" />
          {t('admin.teams.edit')}
        </Button>
        <Button
          variant="neutral"
          size="md"
          className="border-line-strong px-4 text-error hover:bg-error-subtle hover:text-error"
          disabled={!!pending}
          aria-label={t('admin.teams.deleteNamed', { name: team.name })}
          onClick={() => onDelete(team)}
        >
          <Trash2 aria-hidden="true" />
          {t('admin.teams.delete')}
        </Button>
      </div>
    </PendingCard>
  )
}
