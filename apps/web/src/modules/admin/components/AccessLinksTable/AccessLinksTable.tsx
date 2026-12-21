import type { ColumnDef } from '@tanstack/react-table'
import { parseISO } from 'date-fns'
import { Check, Copy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCopyToClipboard } from 'usehooks-ts'
import { Button, Spinner } from '@/shared/components/atoms'
import { StatusBadge, type StatusTone } from '@/shared/components/molecules'
import { DataTable } from '@/shared/components/organisms'
import type { AccessLink, AccessLinkStatus } from '../../types/admin.types'

const STATUS_TONES: Record<AccessLinkStatus, StatusTone> = {
  active: 'success',
  used: 'info',
  expired: 'warning',
  revoked: 'error',
}

/** A link created in this session: its address (shortened) and a Copy button. */
function LinkAddress({ address, label }: { address: string; label: string }) {
  const { t } = useTranslation()
  const [, copy] = useCopyToClipboard()
  const [copied, setCopied] = useState(false)
  return (
    <span className="flex max-w-72 items-center gap-1.5">
      <span dir="ltr" className="min-w-0 truncate" title={address}>
        {label !== '—' ? label : address.replace(/^https?:\/\//, '')}
      </span>
      <button
        type="button"
        onClick={() => void copy(address).then(setCopied)}
        aria-label={t(copied ? 'admin.accessLinks.copied' : 'admin.accessLinks.copy')}
        title={t(copied ? 'admin.accessLinks.copied' : 'admin.accessLinks.copy')}
        className="shrink-0 cursor-pointer rounded-8 p-1.5 text-fg-slate transition-colors hover:bg-background hover:text-fg-default"
      >
        {copied ? (
          <Check aria-hidden="true" className="size-4 text-fg-success" />
        ) : (
          <Copy aria-hidden="true" className="size-4" />
        )}
      </button>
    </span>
  )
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
        cell: ({ row }) => {
          const { address, url } = row.original
          if (address) return <LinkAddress address={address} label={url} />
          if (url !== '—') return <span dir="ltr">{url}</span>
          return (
            <span className="text-fg-muted" title={t('admin.accessLinks.hiddenHint')}>
              {t('admin.accessLinks.hidden')}
            </span>
          )
        },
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
        header: t('attendance.columns.status'),
        cell: ({ row }) =>
          row.original.pending || row.original.revoking ? (
            <span className="inline-flex items-center gap-1.5 text-body-3 text-fg-slate">
              <Spinner size="sm" className="size-4" />
              {t(
                row.original.pending ? 'admin.accessLinks.creating' : 'admin.accessLinks.revoking',
              )}
            </span>
          ) : (
            <StatusBadge tone={STATUS_TONES[row.original.status]}>
              {t(`admin.accessLinks.status.${row.original.status}`)}
            </StatusBadge>
          ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">{t('admin.accessLinks.revoke')}</span>,
        cell: ({ row }) =>
          row.original.status === 'active' &&
          !row.original.pending &&
          !row.original.revoking && (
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
      rowClassName={(link) =>
        link.pending || link.revoking ? 'animate-pulse opacity-60' : undefined
      }
      empty={t('admin.accessLinks.empty')}
    />
  )
}
