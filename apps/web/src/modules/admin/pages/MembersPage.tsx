import { useSession } from '@/modules/auth'
import { Plus } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Select } from '@/shared/components/atoms'
import { ConfirmDialog, PageHeader, SegmentedControl } from '@/shared/components/molecules'
import { InviteMembersDialog, type InviteRequest } from '../components/InviteMembersDialog'
import { MembersTable } from '../components/MembersTable'
import type { Member, MemberFilter, MemberRole, TeamFilter } from '../types/admin.types'
import { TEAM_FILTERS } from '../utils/admin.constants'
import { members as memberMock } from '../utils/members.mock'

const FILTERS: MemberFilter[] = ['all', 'mentors', 'students', 'invited']

const matchesFilter = (member: Member, filter: MemberFilter) =>
  filter === 'all' ||
  (filter === 'invited' && member.membership === 'invited') ||
  (filter === 'mentors' && member.role === 'mentor') ||
  (filter === 'students' && member.role === 'student')

/** Members — source: docs/ui/02-admin-dashboard/Members(-1).png (mock data). */
export function MembersPage() {
  const { organization } = useSession()
  const { t } = useTranslation()
  const [members, setMembers] = useState(memberMock)
  const [filter, setFilter] = useState<MemberFilter>('all')
  const [team, setTeam] = useState<TeamFilter>('all')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [revoking, setRevoking] = useState<Member | null>(null)

  const visible = useMemo(
    () => members.filter((m) => matchesFilter(m, filter) && (team === 'all' || m.team === team)),
    [members, filter, team],
  )
  const teamCount = useMemo(() => new Set(members.map((m) => m.team)).size, [members])

  // TODO(api): PATCH the member's role.
  const changeRole = useCallback(
    (member: Member, role: MemberRole) =>
      setMembers((current) => current.map((m) => (m.id === member.id ? { ...m, role } : m))),
    [],
  )
  const onRevoke = useCallback((member: Member) => setRevoking(member), [])

  // TODO(api): send SMS invitations; invited people show as "Invite pending" until they join.
  const invite = ({ phones, team: inviteTeam, role }: InviteRequest) =>
    setMembers((current) => [
      ...current,
      ...phones.map<Member>((phone) => ({
        id: crypto.randomUUID(),
        name: phone,
        phone,
        role,
        team: inviteTeam,
        presence: 'offline',
        membership: 'invited',
      })),
    ])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nav.members')}
        subtitle={t('admin.members.subtitle', { count: members.length, teams: teamCount })}
        actions={
          <Button className="px-4" onClick={() => setInviteOpen(true)}>
            <Plus aria-hidden="true" />
            {t('admin.members.invite')}
          </Button>
        }
      />

      <section className="rounded-24 bg-surface p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap gap-2">
          <SegmentedControl
            label={t('admin.members.filter')}
            value={filter}
            onChange={setFilter}
            className="border border-line-strong"
            itemClassName="flex-none px-3 py-1.5 text-body-3"
            options={FILTERS.map((value) => ({
              value,
              label: t(`admin.members.filters.${value}`),
            }))}
          />
          <Select
            aria-label={t('attendance.columns.team')}
            className="h-auto min-h-10 w-auto min-w-30"
            value={team}
            onValueChange={(value) => setTeam(value as TeamFilter)}
            options={TEAM_FILTERS.map((value) => ({ value, label: t(`admin.teams.${value}`) }))}
          />
        </div>

        <MembersTable members={visible} onRoleChange={changeRole} onRevoke={onRevoke} />
      </section>

      <InviteMembersDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        organization={organization?.name ?? ''}
        onInvite={invite}
      />
      <ConfirmDialog
        open={revoking !== null}
        onOpenChange={(open) => !open && setRevoking(null)}
        tone="danger"
        title={t('admin.members.revokeDialog.title', { name: revoking?.name ?? '' })}
        description={t('admin.members.revokeDialog.description')}
        confirmLabel={t('admin.members.revoke')}
        // TODO(api): revoke all of the member's sessions (signs them out everywhere).
        onConfirm={() => setRevoking(null)}
      />
    </div>
  )
}
