import { describe, expect, it } from 'vitest'
import { documentToCsv, exportFilename, type ExportDocument } from './export'

interface Row {
  name: string
  status: 'onTime' | 'late'
}

const doc: ExportDocument<Row> = {
  title: 'Attendance',
  filename: 'attendance',
  columns: [
    { key: 'member', label: 'Member', value: (r) => r.name },
    {
      key: 'status',
      label: 'Status',
      value: (r) => (r.status === 'late' ? 'متأخر' : 'في الموعد'),
      csv: (r) => r.status,
    },
  ],
  rows: [
    { name: 'Sara, Al-Amri', status: 'late' },
    { name: 'نور خليل', status: 'onTime' },
  ],
}

describe('documentToCsv', () => {
  it('uses column keys as headers and raw csv values, quoting commas', () => {
    expect(documentToCsv(doc)).toBe('member,status\n"Sara, Al-Amri",late\nنور خليل,onTime')
  })

  it('writes only the header for an empty document', () => {
    expect(documentToCsv({ ...doc, rows: [] })).toBe('member,status')
  })
})

describe('exportFilename', () => {
  it('appends the date', () => {
    expect(exportFilename('attendance', new Date(2026, 11, 19))).toBe('attendance-2026-12-19')
  })
})
