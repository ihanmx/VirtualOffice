import type { ColumnDef } from '@tanstack/react-table'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { AttendanceRecord } from '@/shared/types/attendance'
import { cn } from '@/shared/utils/cn'
import { formatMinutes } from '@/shared/utils/duration'
import { Button, ProgressBar } from '../../atoms'
import { AttendanceBadge, PersonCell } from '../../molecules'
import { DataTable } from '../DataTable'

export interface AttendanceTableProps<R extends AttendanceRecord> {
  records: R[]
  /** Accessible name of the table. */
  label: string
  /** First column header: "Member" (admin), "Student" (mentor). */
  memberHeader?: string
  /** Adds the Team column, labelled by this function. */
  teamLabel?: (record: R) => string
  /** Admin view: progress bar under "Connected" and the Disconnects column. */
  detailed?: boolean
  /** Row button: "Adjust" (admin), "Request edit" (mentor). */
  action: { label: string; onClick: (record: R) => void }
  /** Adds "Details" to rows that have an attendance record. Mentors may not open their students'. */
  onDetails?: (record: R) => void
  /** Row style of the DataTable: tinted cards (admin) or divider lines (mentor). */
  variant?: 'cards' | 'lines'
}

/** A day's attendance rows (TanStack Table via the shared DataTable), for every role. */
export function AttendanceTable<R extends AttendanceRecord>({
  records,
  label,
  memberHeader,
  teamLabel,
  detailed = false,
  action,
  onDetails,
  variant,
}: AttendanceTableProps<R>) {
  const { t } = useTranslation()
  const { label: actionLabel, onClick } = action

  const columns = useMemo<ColumnDef<R, unknown>[]>(
    () => [
      {
        id: 'member',
        header: memberHeader ?? t('attendance.columns.member'),
        accessorKey: 'name',
        enableSorting: true,
        cell: ({ row }) => (
          <PersonCell
            size="md"
            name={row.original.name}
            tone={row.original.tone}
            subtitle={t(`roles.${row.original.role}`)}
          />
        ),
      },
      ...(teamLabel
        ? [
            {
              id: 'team',
              header: t('attendance.columns.team'),
              accessorKey: 'team',
              cell: ({ row }) => <span className="text-body-2">{teamLabel(row.original)}</span>,
            } satisfies ColumnDef<R, unknown>,
          ]
        : []),
      {
        id: 'scheduled',
        header: t('attendance.columns.scheduled'),
        cell: ({ row }) => (
          <span className="text-fg-slate">
            {row.original.scheduledStart} – {row.original.scheduledEnd}
          </span>
        ),
      },
      {
        id: 'firstJoin',
        header: t('attendance.columns.firstJoin'),
        cell: ({ row }) => <span className="text-fg-slate">{row.original.firstJoin ?? '—'}</span>,
      },
      {
        id: 'lateness',
        header: t('attendance.columns.lateness'),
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
        header: t('attendance.columns.connected'),
        accessorKey: 'connectedMin',
        enableSorting: true,
        cell: ({ row }) => {
          const time =
            row.original.connectedMin > 0 ? formatMinutes(row.original.connectedMin) : '—'
          return detailed ? (
            <span className="flex w-30 flex-col gap-1.5">
              <span className="text-body-2">{time}</span>
              <ProgressBar
                value={(row.original.connectedMin / row.original.scheduledMin) * 100}
                label={t('attendance.columns.connected')}
                className="h-1"
              />
            </span>
          ) : (
            <span className="text-body-2">{time}</span>
          )
        },
      },
      ...(detailed
        ? [
            {
              id: 'disconnects',
              header: t('attendance.columns.disconnects'),
              accessorKey: 'disconnects',
              cell: ({ row }) => <span className="text-fg-slate">{row.original.disconnects}</span>,
            } satisfies ColumnDef<R, unknown>,
          ]
        : []),
      {
        id: 'status',
        header: t('attendance.columns.status'),
        cell: ({ row }) => {
          const record = row.original
          const badge = <AttendanceBadge status={record.status} final={record.final} />
          if (!record.correction) return badge
          return (
            <span className="flex flex-col items-start gap-1">
              {badge}
              <span className="text-body-4 text-fg-slate" title={record.correction.reason}>
                {t('attendance.correctedBy', { name: record.correction.by })}
              </span>
            </span>
          )
        },
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">{actionLabel}</span>,
        cell: ({ row }) => (
          <div className="flex justify-end gap-2">
            {onDetails && row.original.attendanceId && (
              <Button
                variant="neutral"
                size="md"
                className="border-line-strong px-4 text-fg-slate"
                onClick={() => onDetails(row.original)}
              >
                {t('attendance.record.open')}
              </Button>
            )}
            <Button
              variant="neutral"
              size="md"
              className="border-line-strong px-4 text-fg-slate"
              onClick={() => onClick(row.original)}
            >
              {actionLabel}
            </Button>
          </div>
        ),
      },
    ],
    [t, memberHeader, teamLabel, detailed, actionLabel, onClick, onDetails],
  )

  return (
    <DataTable
      label={label}
      variant={variant}
      data={records}
      columns={columns}
      getRowId={(record) => record.id}
      empty={t('attendance.empty')}
    />
  )
}
