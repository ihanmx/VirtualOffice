import type { ColumnDef } from '@tanstack/react-table'
import { parseISO } from 'date-fns'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { StatusBadge, type StatusTone } from '@/shared/components/molecules'
import { DataTable } from '@/shared/components/organisms'
import { formatMoney } from '@/shared/utils/money'
import type { Invoice, InvoiceStatus } from '../../types/admin.types'

const STATUS_TONES: Record<InvoiceStatus, StatusTone> = {
  trial: 'info',
  paid: 'success',
  due: 'warning',
  failed: 'error',
}

export interface InvoicesTableProps {
  invoices: Invoice[]
  onDownload: (invoice: Invoice) => void
  /** Pay a due invoice at the payment provider. */
  onPay?: (invoice: Invoice) => void
  /** The invoice being paid or downloaded (spinner on its button). */
  busy?: { id: string; action: 'pay' | 'download' }
}

/** Monthly invoices with plan change, amount, status and PDF download. */
export function InvoicesTable({ invoices, onDownload, onPay, busy }: InvoicesTableProps) {
  const { t, i18n } = useTranslation()

  const columns = useMemo<ColumnDef<Invoice, unknown>[]>(() => {
    const month = new Intl.DateTimeFormat(i18n.language, { month: 'short', year: 'numeric' })
    return [
      {
        id: 'month',
        header: t('admin.billing.columns.month'),
        cell: ({ row }) => month.format(parseISO(row.original.month)),
      },
      {
        id: 'plan',
        header: t('admin.billing.columns.plan'),
        cell: ({ row }) => (
          <>
            {row.original.fromPlan}{' '}
            <span aria-hidden="true" className="rtl:inline-block rtl:-scale-x-100">
              →
            </span>
            <span className="sr-only">{t('admin.billing.to')}</span> {row.original.toPlan}
          </>
        ),
      },
      {
        id: 'amount',
        header: t('admin.billing.columns.amount'),
        cell: ({ row }) => formatMoney(row.original.amount, row.original.currency, i18n.language),
      },
      {
        id: 'status',
        header: t('attendance.columns.status'),
        cell: ({ row }) => (
          <StatusBadge tone={STATUS_TONES[row.original.status]}>
            {t(`admin.billing.status.${row.original.status}`)}
          </StatusBadge>
        ),
      },
      {
        id: 'pdf',
        header: () => <span className="sr-only">{t('admin.billing.pdf')}</span>,
        cell: ({ row }) => (
          <div className="flex justify-end gap-2">
            {onPay && row.original.status === 'due' && (
              <Button
                size="md"
                className="px-4"
                loading={busy?.id === row.original.id && busy.action === 'pay'}
                onClick={() => onPay(row.original)}
              >
                {t('admin.billing.pay')}
              </Button>
            )}
            <Button
              variant="neutral"
              size="md"
              aria-label={t('admin.billing.downloadPdf', {
                month: month.format(parseISO(row.original.month)),
              })}
              className="border-line-strong px-4 text-fg-slate"
              loading={busy?.id === row.original.id && busy.action === 'download'}
              onClick={() => onDownload(row.original)}
            >
              {t('admin.billing.pdf')}
            </Button>
          </div>
        ),
      },
    ]
  }, [t, i18n.language, onDownload, onPay, busy])

  return (
    <DataTable
      label={t('admin.billing.invoices')}
      variant="lines"
      data={invoices}
      columns={columns}
      getRowId={(invoice) => invoice.id}
      empty={t('admin.billing.noInvoices')}
    />
  )
}
