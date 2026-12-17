import { describe, expect, it } from 'vitest'
import { formatClock, formatClockRange } from './dates'

describe('formatClock', () => {
  it('formats a 24h clock time for the locale', () => {
    expect(formatClock('18:00', 'en')).toBe('6:00 PM')
    expect(formatClock('09:05', 'en')).toBe('9:05 AM')
  })

  it('joins a range with an en dash', () => {
    expect(formatClockRange('18:00', '22:00', 'en')).toBe('6:00 PM – 10:00 PM')
  })
})
