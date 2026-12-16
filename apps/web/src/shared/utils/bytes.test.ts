import { describe, expect, it } from 'vitest'
import { formatBytes } from './bytes'

describe('formatBytes', () => {
  it('picks the unit and rounds', () => {
    expect(formatBytes(612 * 1024 ** 2, 'en')).toBe('612 MB')
    expect(formatBytes(1.1 * 1024 ** 3, 'en')).toBe('1.1 GB')
    expect(formatBytes(512, 'en')).toBe('512 byte')
  })
})
