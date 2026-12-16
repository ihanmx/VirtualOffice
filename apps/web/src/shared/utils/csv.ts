import Papa from 'papaparse'

/** Rows → CSV text (papaparse handles quoting of commas, quotes and new lines). */
export function toCsv<T extends Record<string, unknown>>(rows: T[], columns?: (keyof T)[]): string {
  return Papa.unparse(rows, { columns: columns as string[] | undefined, newline: '\n' })
}
