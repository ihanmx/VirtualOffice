import type { ColumnDef } from '@tanstack/react-table'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { ProgressBar } from '@/shared/components/atoms'
import { PersonCell, StatusBadge } from '@/shared/components/molecules'
import { DataTable } from '@/shared/components/organisms'
import { SCORE_FILL, SCORE_TEXT, scoreTone } from '@/shared/utils/attendance'
import { cn } from '@/shared/utils/cn'
import type { Student } from '../../types/admin.types'
import { LATE_WARNING_AT, STANDING_TONES } from '../../utils/admin.constants'

export interface StudentsTableProps {
  students: Student[]
  minimumAttendance: number
  selectedId?: string
  onSelect: (student: Student) => void
}

/** Students with attendance, lateness and standing; a row opens the detail card. */
export function StudentsTable({
  students,
  minimumAttendance,
  selectedId,
  onSelect,
}: StudentsTableProps) {
  const { t } = useTranslation()

  const columns = useMemo<ColumnDef<Student, unknown>[]>(
    () => [
      {
        id: 'student',
        header: t('admin.students.columns.student'),
        accessorKey: 'name',
        enableSorting: true,
        cell: ({ row }) => (
          <PersonCell
            name={row.original.name}
            tone={row.original.tone}
            subtitle={<span dir="ltr">{row.original.phone}</span>}
          />
        ),
      },
      {
        id: 'cohort',
        header: t('admin.students.columns.cohort'),
        cell: ({ row }) => t(`admin.teams.${row.original.team}`),
      },
      { id: 'mentor', header: t('admin.students.columns.mentor'), accessorKey: 'mentor' },
      {
        id: 'attendance',
        header: t('admin.students.columns.attendance'),
        accessorKey: 'attendance',
        enableSorting: true,
        cell: ({ row }) => {
          const tone = scoreTone(row.original.attendance, minimumAttendance)
          return (
            <span className="flex items-center gap-2">
              <span className={cn('w-9', tone === 'error' && SCORE_TEXT.error)}>
                {row.original.attendance}%
              </span>
              <ProgressBar
                value={row.original.attendance}
                fillClassName={SCORE_FILL[tone]}
                label={t('admin.students.columns.attendance')}
                className="h-1.5 w-22"
              />
            </span>
          )
        },
      },
      {
        id: 'late',
        header: t('admin.students.columns.late'),
        accessorKey: 'late',
        enableSorting: true,
        cell: ({ row }) => (
          <span className={cn(row.original.late >= LATE_WARNING_AT && 'text-fg-warning')}>
            {row.original.late}
          </span>
        ),
      },
      {
        id: 'status',
        header: t('admin.attendance.columns.status'),
        cell: ({ row }) => (
          <StatusBadge tone={STANDING_TONES[row.original.standing]}>
            {t(`admin.students.standing.${row.original.standing}`)}
          </StatusBadge>
        ),
      },
    ],
    [t, minimumAttendance],
  )

  return (
    <DataTable
      label={t('admin.nav.students')}
      variant="lines"
      tableClassName="min-w-180"
      data={students}
      columns={columns}
      getRowId={(student) => student.id}
      selectedRowId={selectedId}
      onRowClick={onSelect}
      empty={t('admin.attendance.empty')}
    />
  )
}
