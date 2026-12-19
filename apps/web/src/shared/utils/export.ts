import { format } from 'date-fns'
import { toCsv } from './csv'

type Cell = string | number

/** One exported column. The CSV keeps machine-friendly headers and values; the PDF is for people. */
export interface ExportColumn<R> {
  /** CSV header, snake_case (stable for spreadsheets and imports). */
  key: string
  /** PDF header, translated. */
  label: string
  /** Value shown in the PDF (translated, formatted). */
  value: (row: R) => Cell
  /** CSV value when it differs from `value` (raw codes, minutes…). */
  csv?: (row: R) => Cell
  /** Only in one format, e.g. separate numbers in the CSV shown combined ("4 / 5") in the PDF. */
  only?: 'csv' | 'pdf'
}

/** Everything an export needs: one definition feeds both the CSV and the PDF. */
export interface ExportDocument<R> {
  title: string
  /** Period, filters… printed under the title. */
  subtitle?: string
  /** File name without extension; the date is appended. */
  filename: string
  columns: ExportColumn<R>[]
  rows: R[]
  /** Printed in the PDF header (SRS §6.3: exports respect the organization's time zone). */
  organization?: string
  timezone?: string
}

/** CSV text of a document (header row = column keys). */
export function documentToCsv<R>(doc: ExportDocument<R>): string {
  const columns = doc.columns.filter((column) => column.only !== 'pdf')
  const rows = doc.rows
  const keys = columns.map((column) => column.key)
  return toCsv(
    rows.map((row) => Object.fromEntries(columns.map((c) => [c.key, (c.csv ?? c.value)(row)]))),
    keys,
  )
}

/** "attendance-2026-12-19" */
export function exportFilename(base: string, date: Date = new Date()): string {
  return `${base}-${format(date, 'yyyy-MM-dd')}`
}

/**
 * Save CSV as a file. Starts with a UTF-8 BOM so Excel opens Arabic text correctly
 * (without it Excel guesses a legacy encoding and shows garbled characters).
 */
export function downloadCsv(csv: string, filename: string): void {
  downloadBlob(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }), `${filename}.csv`)
}

/** Save a file the browser already has (a Blob) under `filename`. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
