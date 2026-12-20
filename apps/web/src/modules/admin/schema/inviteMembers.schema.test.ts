import { describe, expect, it } from 'vitest'
import { inviteMembersSchema, splitLines } from './inviteMembers.schema'

const valid = { phones: '+20 10 5555 0101\n+20 11 5555 0202', team: 'frontend', role: 'student' }

describe('inviteMembersSchema', () => {
  it('splits non-empty lines', () => {
    expect(splitLines(' +20 1\n\n +20 2 \r\n')).toEqual(['+20 1', '+20 2'])
  })

  it('accepts international numbers, one per line', () => {
    expect(inviteMembersSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects a number without its country code', () => {
    const result = inviteMembersSchema.safeParse({ ...valid, phones: '010 5555 0101' })
    expect(result.success).toBe(false)
  })

  it('requires a role (the team is optional)', () => {
    const result = inviteMembersSchema.safeParse({ ...valid, team: '', role: '' })
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(['role'])
  })
})
