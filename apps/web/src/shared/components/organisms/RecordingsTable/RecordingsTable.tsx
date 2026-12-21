import type { ColumnDef } from '@tanstack/react-table'
import { parseISO } from 'date-fns'
import { Video } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, buttonVariants } from '@/shared/components/atoms'
import type { Recording } from '@/shared/types/recordings'
import { formatBytes } from '@/shared/utils/bytes'
import { cn } from '@/shared/utils/cn'
import { formatMinutes } from '@/shared/utils/duration'
import { DataTable } from '../DataTable'
import { UploadStatus } from './UploadStatus'

const outline = 'border-line-strong px-4 text-body-1 text-fg-slate'

export interface RecordingsTableProps {
  recordings: Recording[]
  /** Omit to hide the retry button (only admins may retry). */
  onRetry?: (recording: Recording) => void
  /** Omit to hide delete (admins only). */
  onDelete?: (recording: Recording) => void
}

/** Finished sessions and their Drive upload state. */
export function RecordingsTable({ recordings, onRetry, onDelete }: RecordingsTableProps) {
  const { t, i18n } = useTranslation()

  const columns = useMemo<ColumnDef<Recording, unknown>[]>(() => {
    const day = new Intl.DateTimeFormat(i18n.language, { month: 'short', day: 'numeric' })
    return [
      {
        id: 'session',
        header: t('recordings.columns.session'),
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
      { id: 'host', header: t('recordings.columns.host'), accessorKey: 'host' },
      {
        id: 'duration',
        header: t('recordings.columns.duration'),
        accessorKey: 'durationMin',
        enableSorting: true,
        cell: ({ row }) => {
          const minutes = row.original.durationMin
          return minutes < 60 ? t('common.minutes', { count: minutes }) : formatMinutes(minutes)
        },
      },
      {
        id: 'size',
        header: t('recordings.columns.size'),
        accessorKey: 'sizeBytes',
        enableSorting: true,
        cell: ({ row }) => formatBytes(row.original.sizeBytes, i18n.language),
      },
      {
        id: 'upload',
        header: t('recordings.columns.upload'),
        cell: ({ row }) => <UploadStatus upload={row.original.upload} />,
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">{t('recordings.columns.actions')}</span>,
        cell: ({ row }) => {
          const { upload, driveUrl } = row.original
          const main =
            upload.state === 'uploaded' && driveUrl ? (
              <a
                href={driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: 'neutral', size: 'md' }), outline)}
              >
                {t('recordings.openInDrive')}
              </a>
            ) : upload.state === 'failed' && onRetry ? (
              <Button size="md" className="px-4 text-body-1" onClick={() => onRetry(row.original)}>
                {t('recordings.retry')}
              </Button>
            ) : null
          // A running recording is stopped from the office, not deleted.
          const remove = onDelete && upload.state !== 'recording' && (
            <Button
              variant="neutral"
              size="md"
              className={outline}
              onClick={() => onDelete(row.original)}
            >
              {t('recordings.delete')}
            </Button>
          )
          if (!main && !remove) return null
          return (
            <div className="flex justify-end gap-2">
              {main}
              {remove}
            </div>
          )
        },
      },
    ]
  }, [t, i18n.language, onRetry, onDelete])

  return (
    <DataTable
      label={t('dashboard.nav.recordings')}
      variant="lines"
      data={recordings}
      columns={columns}
      getRowId={(recording) => recording.id}
      empty={t('recordings.empty')}
    />
  )
}
