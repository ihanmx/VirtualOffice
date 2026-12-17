import type { ColumnDef } from '@tanstack/react-table'
import { parseISO } from 'date-fns'
import { Video } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, buttonVariants } from '@/shared/components/atoms'
import { DataTable } from '@/shared/components/organisms'
import { formatBytes } from '@/shared/utils/bytes'
import { cn } from '@/shared/utils/cn'
import { formatMinutes } from '@/shared/utils/duration'
import type { Recording } from '../../types/admin.types'
import { UploadStatus } from './UploadStatus'

const outline = 'border-line-strong px-4 text-body-1 text-fg-slate'

export interface RecordingsTableProps {
  recordings: Recording[]
  onRetry: (recording: Recording) => void
}

/** Finished sessions and their Drive upload state. */
export function RecordingsTable({ recordings, onRetry }: RecordingsTableProps) {
  const { t, i18n } = useTranslation()

  const columns = useMemo<ColumnDef<Recording, unknown>[]>(() => {
    const day = new Intl.DateTimeFormat(i18n.language, { month: 'short', day: 'numeric' })
    return [
      {
        id: 'session',
        header: t('admin.recordings.columns.session'),
        accessorKey: 'title',
        cell: ({ row }) => (
          <span className="flex items-center gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-8 bg-background text-brand-to">
              <Video aria-hidden="true" className="size-4" />
            </span>
            <span>
              <span className="block">{row.original.title}</span>
              <span className="block text-body-3 text-fg-slate">
                {day.format(parseISO(row.original.date))}
              </span>
            </span>
          </span>
        ),
      },
      { id: 'host', header: t('admin.recordings.columns.host'), accessorKey: 'host' },
      {
        id: 'duration',
        header: t('admin.recordings.columns.duration'),
        accessorKey: 'durationMin',
        enableSorting: true,
        cell: ({ row }) => {
          const minutes = row.original.durationMin
          return minutes < 60 ? t('common.minutes', { count: minutes }) : formatMinutes(minutes)
        },
      },
      {
        id: 'size',
        header: t('admin.recordings.columns.size'),
        accessorKey: 'sizeBytes',
        enableSorting: true,
        cell: ({ row }) => formatBytes(row.original.sizeBytes, i18n.language),
      },
      {
        id: 'upload',
        header: t('admin.recordings.columns.upload'),
        cell: ({ row }) => <UploadStatus upload={row.original.upload} />,
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">{t('admin.recordings.columns.actions')}</span>,
        cell: ({ row }) => {
          const { upload, driveUrl } = row.original
          if (upload.state === 'uploaded' && driveUrl) {
            return (
              <a
                href={driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: 'neutral', size: 'md' }), outline)}
              >
                {t('admin.recordings.openInDrive')}
              </a>
            )
          }
          if (upload.state === 'failed') {
            return (
              <Button size="md" className="px-4 text-body-1" onClick={() => onRetry(row.original)}>
                {t('admin.recordings.retry')}
              </Button>
            )
          }
          return null
        },
      },
    ]
  }, [t, i18n.language, onRetry])

  return (
    <DataTable
      label={t('dashboard.nav.recordings')}
      variant="lines"
      data={recordings}
      columns={columns}
      getRowId={(recording) => recording.id}
      empty={t('admin.recordings.empty')}
    />
  )
}
