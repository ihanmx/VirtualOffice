import type { ColumnDef } from '@tanstack/react-table'
import { parseISO } from 'date-fns'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { StatusBadge, type StatusTone } from '@/shared/components/molecules'
import { DataTable } from '@/shared/components/organisms'
import type { AccessLink, AccessLinkStatus } from '../../types/admin.types'

const STATUS_TONES: Record<AccessLinkStatus, StatusTone> = {
  active: 'success',
  used: 'info',
  expired: 'warning',
  revoked: 'error',
}

export interface AccessLinksTableProps {
  links: AccessLink[]
  onRevoke: (link: AccessLink) => void
}

/** Access links: type, destination, expiry, usage against the cap and status. */
export function AccessLinksTable({ links, onRevoke }: AccessLinksTableProps) {
  const { t, i18n } = useTranslation()

  const columns = useMemo<ColumnDef<AccessLink, unknown>[]>(() => {
    const day = new Intl.DateTimeFormat(i18n.language, { month: 'short', day: 'numeric' })
    return [
      {
        id: 'link',
        header: t('admin.accessLinks.columns.link'),
        cell: ({ row }) => <span dir="ltr">{row.original.url}</span>,
      },
      {
        id: 'type',
        header: t('admin.accessLinks.columns.type'),
        cell: ({ row }) => t(`admin.accessLinks.types.${row.original.type}`),
      },
      {
        id: 'destination',
        header: t('admin.accessLinks.columns.destination'),
        accessorKey: 'destination',
      },
      {
        id: 'expires',
        header: t('admin.accessLinks.columns.expires'),
        cell: ({ row }) => {
          const { expiresAt, expiresInMin } = row.original
          if (expiresAt) return day.format(parseISO(expiresAt))
          if (expiresInMin) return t('admin.accessLinks.minutesAfterIssue', { count: expiresInMin })
          return t('admin.accessLinks.never')
        },
      },
      {
        id: 'usage',
        header: t('admin.accessLinks.columns.usage'),
        cell: ({ row }) =>
          row.original.cap ? (
            `${row.original.uses} / ${row.original.cap}`
          ) : (
            <span aria-label={t('admin.accessLinks.noCap')}>—</span>
          ),
      },
      {
        id: 'status',
        header: t('admin.attendance.columns.status'),
        cell: ({ row }) => (
          <StatusBadge tone={STATUS_TONES[row.original.status]}>
            {t(`admin.accessLinks.status.${row.original.status}`)}
          </StatusBadge>
        ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">{t('admin.accessLinks.revoke')}</span>,
        cell: ({ row }) =>
          row.original.status === 'active' && (
            <Button
              variant="neutral"
              size="md"
              className="border-line-strong px-4 text-body-1 text-fg-slate"
              onClick={() => onRevoke(row.original)}
            >
              {t('admin.accessLinks.revoke')}
            </Button>
          ),
      },
    ]
  }, [t, i18n.language, onRevoke])

  return (
    <DataTable
      label={t('admin.nav.accessLinks')}
      variant="lines"
      data={links}
      columns={columns}
      getRowId={(link) => link.id}
      empty={t('admin.accessLinks.empty')}
    />
  )
}
