import type { ColumnDef } from '@tanstack/react-table'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar, Button, ProgressBar } from '@/shared/components/atoms'
import { AttendanceBadge } from '@/shared/components/molecules'
import { DataTable } from '@/shared/components/organisms'
import { cn } from '@/shared/utils/cn'
import { formatMinutes } from '@/shared/utils/duration'
import type { AttendanceRecord } from '../../types/admin.types'

export interface AttendanceTableProps {
  records: AttendanceRecord[]
  onAdjust: (record: AttendanceRecord) => void
}

/** Today's attendance rows (TanStack Table via the shared DataTable). */
export function AttendanceTable({ records, onAdjust }: AttendanceTableProps) {
  const { t } = useTranslation()

  const columns = useMemo<ColumnDef<AttendanceRecord, unknown>[]>(
    () => [
      {
        id: 'member',
        header: t('admin.attendance.columns.member'),
        accessorKey: 'name',
        enableSorting: true,
        cell: ({ row }) => (
          <span className="flex items-center gap-2.5">
            <Avatar name={row.original.name} tone={row.original.tone} size="md" />
            <span>
              <span className="block text-body-2">{row.original.name}</span>
              <span className="block text-body-4 text-fg-slate">
                {t(`admin.roles.${row.original.role}`)}
              </span>
            </span>
          </span>
        ),
      },
      {
        id: 'team',
        header: t('admin.attendance.columns.team'),
        accessorKey: 'team',
        cell: ({ row }) => (
          <span className="text-body-2">{t(`admin.teams.${row.original.team}`)}</span>
        ),
      },
      {
        id: 'scheduled',
        header: t('admin.attendance.columns.scheduled'),
        cell: ({ row }) => (
          <span className="text-fg-slate">
            {row.original.scheduledStart} – {row.original.scheduledEnd}
          </span>
        ),
      },
      {
        id: 'firstJoin',
        header: t('admin.attendance.columns.firstJoin'),
        cell: ({ row }) => <span className="text-fg-slate">{row.original.firstJoin ?? '—'}</span>,
      },
      {
        id: 'lateness',
        header: t('admin.attendance.columns.lateness'),
        accessorKey: 'latenessMin',
        enableSorting: true,
        cell: ({ row }) => (
          <span className={cn(row.original.latenessMin > 0 ? 'text-fg-warning' : 'text-fg-slate')}>
            {row.original.latenessMin}
          </span>
        ),
      },
      {
        id: 'connected',
        header: t('admin.attendance.columns.connected'),
        accessorKey: 'connectedMin',
        enableSorting: true,
        cell: ({ row }) => (
          <span className="flex w-30 flex-col gap-1.5">
            <span className="text-body-2">
              {row.original.connectedMin > 0 ? formatMinutes(row.original.connectedMin) : '—'}
            </span>
            <ProgressBar
              value={(row.original.connectedMin / row.original.scheduledMin) * 100}
              label={t('admin.attendance.columns.connected')}
              className="h-1"
            />
          </span>
        ),
      },
      {
        id: 'disconnects',
        header: t('admin.attendance.columns.disconnects'),
        accessorKey: 'disconnects',
        cell: ({ row }) => <span className="text-fg-slate">{row.original.disconnects}</span>,
      },
      {
        id: 'status',
        header: t('admin.attendance.columns.status'),
        cell: ({ row }) => <AttendanceBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">{t('admin.attendance.adjust')}</span>,
        cell: ({ row }) => (
          <Button
            variant="neutral"
            size="md"
            className="border-line-strong px-3 text-body-1 text-fg-slate"
            onClick={() => onAdjust(row.original)}
          >
            {t('admin.attendance.adjust')}
          </Button>
        ),
      },
    ],
    [t, onAdjust],
  )

  return (
    <DataTable
      label={t('admin.nav.attendanceToday')}
      data={records}
      columns={columns}
      getRowId={(record) => record.id}
      empty={t('admin.attendance.empty')}
    />
  )
}
