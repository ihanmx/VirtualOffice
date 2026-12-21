import type { ColumnDef } from '@tanstack/react-table'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { ProgressBar } from '@/shared/components/atoms'
import { PersonCell } from '@/shared/components/molecules'
import { DataTable } from '@/shared/components/organisms'
import { useTeamLabel } from '../../hooks/useMembers'
import type { MemberReport } from '../../types/admin.types'

/** "By member" report table (shared DataTable / TanStack Table). */
export function MemberReportTable({ members }: { members: MemberReport[] }) {
  const { t } = useTranslation()
  const teamLabel = useTeamLabel()

  const columns = useMemo<ColumnDef<MemberReport, unknown>[]>(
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
        id: 'role',
        header: t('admin.attendance.role'),
        cell: ({ row }) => t(`roles.${row.original.role}`),
      },
      {
        id: 'sessions',
        header: t('admin.reports.columns.sessions'),
        cell: ({ row }) => `${row.original.sessionsAttended} / ${row.original.sessionsScheduled}`,
      },
      {
        id: 'punctuality',
        header: t('admin.reports.columns.punctuality'),
        accessorKey: 'punctuality',
        enableSorting: true,
        cell: ({ row }) => (
          <span className="flex items-center gap-3">
            <ProgressBar
              value={row.original.punctuality}
              label={t('admin.reports.columns.punctuality')}
              className="h-1 w-20"
            />
            {row.original.punctuality}%
          </span>
        ),
      },
      {
        id: 'avgLateness',
        header: t('admin.reports.columns.avgLateness'),
        accessorKey: 'avgLatenessMin',
        enableSorting: true,
        cell: ({ row }) => t('common.minutes', { count: row.original.avgLatenessMin }),
      },
      {
        id: 'connected',
        header: t('admin.reports.columns.connected'),
        cell: ({ row }) => `${row.original.connectedHours}h / ${row.original.scheduledHours}h`,
      },
      {
        id: 'leftEarly',
        header: t('admin.reports.columns.leftEarly'),
        accessorKey: 'leftEarly',
      },
    ],
    [t, teamLabel],
  )

  return (
    <DataTable
      label={t('admin.reports.byMember')}
      variant="lines"
      data={members}
      columns={columns}
      getRowId={(member) => member.id}
      empty={t('attendance.empty')}
    />
  )
}
