import { useSession } from '@/modules/auth'
import { Plus } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { Button, buttonVariants, Select } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'
import { Alert, ConfirmDialog, PageHeader, SegmentedControl } from '@/shared/components/molecules'
import { InviteMembersDialog, type InviteRequest } from '../components/InviteMembersDialog'
import { MembersTable } from '../components/MembersTable'
import { useMemberActions, useMembers, useTeamFilterOptions } from '../hooks/useMembers'
import type { Member, MemberFilter, OrgMemberRole, TeamFilter } from '../types/admin.types'

const FILTERS: MemberFilter[] = ['all', 'mentors', 'students', 'invited']

const matchesFilter = (member: Member, filter: MemberFilter) =>
  filter === 'all' ||
  (filter === 'invited' && member.membership === 'invited') ||
  (filter === 'mentors' && member.role === 'mentor') ||
  (filter === 'students' && member.role === 'student')

/** Members — source: docs/ui/02-admin-dashboard/Members(-1).png. Data: GET /orgs/{org}/members. */
export function MembersPage() {
  const { organization } = useSession()
  const { t } = useTranslation()
  const { members } = useMembers()
  const teamOptions = useTeamFilterOptions()
  const { changeRole, revokeSessions, invite } = useMemberActions()
  const [filter, setFilter] = useState<MemberFilter>('all')
  const [team, setTeam] = useState<TeamFilter>('all')
  const [revoking, setRevoking] = useState<Member | null>(null)
  const [error, setError] = useState<string | null>(null)
  // `?search=` comes from the top-bar search (a picked person); `?invite=1` from the organization
  // menu (Invite members) opens the invite dialog. Each changes only its own parameter.
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search')?.trim().toLowerCase() ?? ''
  const setParam = (name: string, value: string | null) =>
    setSearchParams(
      (params) => {
        if (value === null) params.delete(name)
        else params.set(name, value)
        return params
      },
      { replace: true },
    )
  const inviteOpen = searchParams.has('invite')
  const setInviteOpen = (open: boolean) => setParam('invite', open ? '1' : null)

  const visible = useMemo(
    () =>
      members.filter(
        (m) =>
          matchesFilter(m, filter) &&
          (team === 'all' || m.team === team) &&
          (!search || m.name.toLowerCase().includes(search) || m.phone.includes(search)),
      ),
    [members, filter, team, search],
  )
  const teamCount = teamOptions.length - 1

  const onError = useCallback((cause: Error) => setError(cause.message), [])
  const { mutate: mutateRole } = changeRole
  const onRoleChange = useCallback(
    (member: Member, role: OrgMemberRole) => mutateRole({ id: member.id, role }, { onError }),
    [mutateRole, onError],
  )
  const onRevoke = useCallback((member: Member) => setRevoking(member), [])

  const onInvite = (request: InviteRequest) => invite.mutate(request, { onError })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nav.members')}
        subtitle={t('admin.members.subtitle', { count: members.length, teams: teamCount })}
        actions={
          <Button size="md" className="px-4" onClick={() => setInviteOpen(true)}>
            <Plus aria-hidden="true" />
            {t('admin.members.invite')}
          </Button>
        }
      />

      {error && <Alert tone="error">{error}</Alert>}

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
            onValueChange={setTeam}
            options={teamOptions}
          />
        </div>

        {search && (
          <p className="mb-4 flex flex-wrap items-center gap-2 text-body-3 text-fg-slate">
            {t('admin.members.searchResults', { search: searchParams.get('search') })}
            <button
              type="button"
              onClick={() => setParam('search', null)}
              className={cn(buttonVariants({ variant: 'link' }), 'text-body-3')}
            >
              {t('admin.members.clearSearch')}
            </button>
          </p>
        )}

        <MembersTable members={visible} onRoleChange={onRoleChange} onRevoke={onRevoke} />
      </section>

      <InviteMembersDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        organization={organization?.name ?? ''}
        onInvite={onInvite}
      />
      <ConfirmDialog
        open={revoking !== null}
        onOpenChange={(open) => !open && setRevoking(null)}
        tone="danger"
        title={t('admin.members.revokeDialog.title', { name: revoking?.name ?? '' })}
        description={t('admin.members.revokeDialog.description')}
        confirmLabel={t('admin.members.revoke')}
        onConfirm={() => {
          if (revoking) revokeSessions.mutate(revoking.id, { onError })
          setRevoking(null)
        }}
      />
    </div>
  )
}
