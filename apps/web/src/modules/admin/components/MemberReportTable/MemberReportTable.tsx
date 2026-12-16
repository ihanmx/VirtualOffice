import type { ColumnDef } from '@tanstack/react-table'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar, ProgressBar } from '@/shared/components/atoms'
import { DataTable } from '@/shared/components/organisms'
import type { MemberReport } from '../../types/admin.types'

/** "By member" report table (shared DataTable / TanStack Table). */
export function MemberReportTable({ members }: { members: MemberReport[] }) {
  const { t } = useTranslation()

  const columns = useMemo<ColumnDef<MemberReport, unknown>[]>(
    () => [
      {
        id: 'member',
        header: t('admin.attendance.columns.member'),
        accessorKey: 'name',
        enableSorting: true,
        cell: ({ row }) => (
          <span className="flex items-center gap-2.5">
            <Avatar
              name={row.original.name}
              tone={row.original.tone}
              size="sm"
              className="size-8"
            />
            <span>
              <span className="block">{row.original.name}</span>
              <span className="block text-body-4 text-fg-slate">
                {t(`admin.teams.${row.original.team}`)}
              </span>
            </span>
          </span>
        ),
      },
      {
        id: 'role',
        header: t('admin.attendance.role'),
        cell: ({ row }) => t(`admin.roles.${row.original.role}`),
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
        cell: ({ row }) => t('admin.reports.minutes', { count: row.original.avgLatenessMin }),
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
    [t],
  )

  return (
    <DataTable
      label={t('admin.reports.byMember')}
      data={members}
      columns={columns}
      getRowId={(member) => member.id}
      empty={t('admin.attendance.empty')}
    />
  )
}
