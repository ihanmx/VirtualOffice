import { describe, expect, it } from 'vitest'
import { formatMinutes } from './duration'

describe('formatMinutes', () => {
  it.each([
    [0, '0m'],
    [45, '45m'],
    [220, '3h 40m'],
    [240, '4h'],
  ])('%i → %s', (minutes, text) => {
    expect(formatMinutes(minutes)).toBe(text)
  })
})
