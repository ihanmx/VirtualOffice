import type { Ref } from 'react'
import { useTranslation } from 'react-i18next'
import type { ExportDocument } from '@/shared/utils/export'
import { Logo } from '../../atoms'

export interface PrintableReportProps<R> {
  document: ExportDocument<R>
  generatedAt: Date
  ref?: Ref<HTMLDivElement>
}

/**
 * The PDF layout: brand, title, organization / time zone / generation time, then the table.
 * Printed by the browser (react-to-print), so Arabic text and right-to-left layout are exact.
 */
export function PrintableReport<R>({ document: doc, generatedAt, ref }: PrintableReportProps<R>) {
  const { t, i18n } = useTranslation()
  const columns = doc.columns.filter((column) => column.only !== 'csv')
  const generated = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'long',
    timeStyle: 'short',
    ...(doc.timezone ? { timeZone: doc.timezone } : {}),
  }).format(generatedAt)

  const meta = [
    doc.organization,
    doc.timezone && t('export.timezone', { timezone: doc.timezone }),
    t('export.generatedAt', { date: generated }),
  ].filter(Boolean)

  return (
    <div ref={ref} dir={i18n.dir()} lang={i18n.language} className="bg-surface p-2 text-fg-default">
      <header className="flex items-start justify-between gap-6 border-b border-line-strong pb-4">
        <div>
          <h1 className="text-h5 font-bold">{doc.title}</h1>
          {doc.subtitle && <p className="mt-1 text-body-2 text-fg-slate">{doc.subtitle}</p>}
          <p className="mt-2 text-body-3 text-fg-slate">{meta.join(' · ')}</p>
        </div>
        <Logo size="sm" />
      </header>

      <table className="mt-4 w-full border-collapse text-start text-body-3">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className="border-b border-line-strong px-2 py-2 text-start font-semibold"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {doc.rows.map((row, index) => (
            // Rows have no shared id field; order is fixed while printing.
            <tr key={index} className="break-inside-avoid">
              {columns.map((column) => (
                <td key={column.key} className="border-b border-line-subtle px-2 py-1.5">
                  {column.value(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-3 text-body-4 text-fg-slate">
        {t('export.rows', { count: doc.rows.length })}
      </p>
    </div>
  )
}
