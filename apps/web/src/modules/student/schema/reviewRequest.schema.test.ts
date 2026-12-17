import { describe, expect, it } from 'vitest'
import { reviewRequestSchema } from './reviewRequest.schema'

describe('reviewRequestSchema', () => {
  it('accepts a session and a reason', () => {
    const result = reviewRequestSchema.safeParse({ sessionId: 's1', reason: 'My camera froze.' })
    expect(result.success).toBe(true)
  })

  it.each([
    ['sessionId', '', 'student.attendance.requestDialog.sessionError'],
    ['reason', '  hi ', 'attendance.correction.reasonError'],
  ])('rejects %s = %j', (key, value, message) => {
    const result = reviewRequestSchema.safeParse({
      sessionId: 's1',
      reason: 'My camera froze.',
      [key]: value,
    })
    expect(result.error?.issues[0]?.message).toBe(message)
  })
})
