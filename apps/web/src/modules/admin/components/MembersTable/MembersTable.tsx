import type { ColumnDef } from '@tanstack/react-table'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Select } from '@/shared/components/atoms'
import { PersonCell, PresenceStatus, StatusBadge } from '@/shared/components/molecules'
import { DataTable } from '@/shared/components/organisms'
import { useTeamLabel, type MembershipStatus } from '../../hooks/useMembers'
import type { Member, OrgMemberRole } from '../../types/admin.types'
import { ORG_ROLES, roleLabelKey } from '../../utils/admin.constants'

export interface MembersTableProps {
  members: Member[]
  onRoleChange: (member: Member, role: OrgMemberRole) => void
  onRevoke: (member: Member) => void
  onStatusChange: (member: Member, status: MembershipStatus) => void
  /** Your own membership: you cannot change your own status. */
  selfId?: string
  /** Members with a change being saved (row pulses). */
  pendingIds?: string[]
}

/** What can be done to a member with each status (invited: nothing yet). */
const STATUS_ACTIONS: Record<Member['membership'], { status: MembershipStatus; key: string }[]> = {
  active: [
    { status: 'suspended', key: 'admin.members.suspend' },
    { status: 'deactivated', key: 'admin.members.deactivate' },
  ],
  suspended: [{ status: 'active', key: 'admin.members.reactivate' }],
  deactivated: [{ status: 'active', key: 'admin.members.reactivate' }],
  invited: [],
}

/** Workspace members: contact, role (editable), team, presence and membership. */
export function MembersTable({
  members,
  onRoleChange,
  onRevoke,
  onStatusChange,
  selfId,
  pendingIds,
}: MembersTableProps) {
  const { t } = useTranslation()
  const teamLabel = useTeamLabel()

  const columns = useMemo<ColumnDef<Member, unknown>[]>(
    () => [
      {
        id: 'member',
        header: t('attendance.columns.member'),
        accessorKey: 'name',
        enableSorting: true,
        cell: ({ row }) => (
          <PersonCell
            name={row.original.name}
            tone={row.original.tone}
            subtitle={teamLabel(row.original.team)}
          />
        ),
      },
      {
        id: 'mobile',
        header: t('admin.members.columns.mobile'),
        cell: ({ row }) => (
          <span dir="ltr" className="text-fg-slate">
            {row.original.phone}
          </span>
        ),
      },
      {
        id: 'role',
        header: t('admin.members.columns.role'),
        cell: ({ row }) => (
          <Select
            aria-label={t('admin.members.changeRole', { name: row.original.name })}
            className="h-10 w-28 rounded-8"
            value={row.original.role}
            onValueChange={(value) => onRoleChange(row.original, value as OrgMemberRole)}
            options={ORG_ROLES.map((value) => ({ value, label: t(roleLabelKey(value)) }))}
          />
        ),
      },
      {
        id: 'team',
        header: t('admin.members.columns.team'),
        accessorKey: 'team',
        enableSorting: true,
        cell: ({ row }) => teamLabel(row.original.team),
      },
      {
        id: 'presence',
        header: t('admin.members.columns.presence'),
        cell: ({ row }) => <PresenceStatus state={row.original.presence} />,
      },
      {
        id: 'membership',
        header: t('admin.members.columns.membership'),
        cell: ({ row }) => (
          <StatusBadge
            tone={
              row.original.membership === 'active'
                ? 'success'
                : row.original.membership === 'invited'
                  ? 'info'
                  : 'error'
            }
          >
            {t(`admin.members.membership.${row.original.membership}`)}
          </StatusBadge>
        ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">{t('admin.members.columns.actions')}</span>,
        cell: ({ row }) => {
          const member = row.original
          const actions = member.id === selfId ? [] : STATUS_ACTIONS[member.membership]
          const button = 'border-line-strong px-2 text-body-1 text-fg-slate'
          return (
            <div className="flex justify-end gap-2">
              {actions.map(({ status, key }) => (
                <Button
                  key={status}
                  variant="neutral"
                  size="md"
                  className={button}
                  onClick={() => onStatusChange(member, status)}
                >
                  {t(key)}
                </Button>
              ))}
              <Button
                variant="neutral"
                size="md"
                className={button}
                onClick={() => onRevoke(member)}
              >
                {t('admin.members.revoke')}
              </Button>
            </div>
          )
        },
      },
    ],
    [t, teamLabel, onRoleChange, onRevoke, onStatusChange, selfId],
  )

  return (
    <DataTable
      label={t('admin.nav.members')}
      variant="lines"
      data={members}
      columns={columns}
      rowClassName={(member) =>
        pendingIds?.includes(member.id) ? 'animate-pulse opacity-60' : undefined
      }
      getRowId={(member) => member.id}
      empty={t('attendance.empty')}
    />
  )
}
