import { describe, expect, it } from 'vitest'
import { localDate, to24h, zonedTime } from './time'

describe('mock server time helpers', () => {
  it('converts design clock times to 24h', () => {
    expect(to24h('9:00 AM')).toBe('09:00')
    expect(to24h('12:55 PM')).toBe('12:55')
    expect(to24h('12:05 AM')).toBe('00:05')
    expect(to24h('6:07 PM')).toBe('18:07')
  })

  it('reads a wall-clock time in the organization time zone', () => {
    expect(new Date(zonedTime('2026-12-19', '18:00', 'Asia/Riyadh')).toISOString()).toBe(
      '2026-12-19T15:00:00.000Z',
    )
    expect(new Date(zonedTime('2026-12-19', '18:00', 'Africa/Cairo')).toISOString()).toBe(
      '2026-12-19T16:00:00.000Z',
    )
  })

  it('gives the local date in the organization time zone', () => {
    const lateNightUtc = Date.parse('2026-12-19T22:30:00Z')
    expect(localDate(lateNightUtc, 'Asia/Riyadh')).toBe('2026-12-20')
    expect(localDate(lateNightUtc, 'UTC')).toBe('2026-12-19')
  })
})
