import { describe, expect, it } from 'vitest'
import { orgPreferences } from '../utils/preferences.mock'
import { preferencesSchema } from './preferences.schema'

describe('preferencesSchema', () => {
  it('accepts the saved preferences', () => {
    expect(preferencesSchema.safeParse(orgPreferences).success).toBe(true)
  })

  it.each([
    ['gracePeriod', 61],
    ['gracePeriod', Number.NaN],
    ['heartbeat', 5],
    ['heartbeat', 30.5],
    ['minAttendance', 0],
    ['minAttendance', 101],
    ['timeZone', ''],
  ])('rejects %s = %s', (key, value) => {
    const result = preferencesSchema.safeParse({ ...orgPreferences, [key]: value })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe(`admin.preferences.errors.${key}`)
  })
})
