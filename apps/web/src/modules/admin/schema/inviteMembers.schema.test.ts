import { describe, expect, it } from 'vitest'
import { inviteMembersSchema, readPeople } from './inviteMembers.schema'

const one = {
  mode: 'one',
  name: 'Omar',
  country: 'EG',
  phone: '10 5555 0101',
  people: '',
  team: 't1',
  role: 'student',
}
const several = { ...one, mode: 'several', name: '', phone: '', people: 'Sara, +20 10 5555 0101' }
const wrong = (form: object) =>
  inviteMembersSchema.safeParse(form).error?.issues.map((issue) => issue.path[0])

describe('readPeople', () => {
  it('reads a name and a number per line, whatever separates them', () => {
    const { people, badLines } = readPeople(
      'Sara Nabil, +20 10 5555 0101\n\nعمر علي، \u202a+20 11 5555 0202\u202c\r\nAbdel-Rahman +966551234567',
    )
    expect(badLines).toEqual([])
    expect(people).toEqual([
      { name: 'Sara Nabil', phone: '+201055550101' },
      { name: 'عمر علي', phone: '+201155550202' },
      { name: 'Abdel-Rahman', phone: '+966551234567' },
    ])
  })

  it('points at lines without a name, a country code or a valid number', () => {
    expect(
      readPeople('Sara, +201055550101\n+201155550202\nOmar, 01055550303\nAli, +2010').badLines,
    ).toEqual([2, 3, 4])
  })

  it('keeps a repeated number once', () => {
    expect(readPeople('Sara, +201055550101\nSara N, +20 10 5555 0101').people).toHaveLength(1)
  })
})

describe('inviteMembersSchema', () => {
  it('accepts one person or a list (the team is optional)', () => {
    expect(wrong({ ...one, team: '' })).toBeUndefined()
    expect(wrong(several)).toBeUndefined()
  })

  it('reports every missing field of the chosen way at once', () => {
    expect(wrong({ ...one, name: ' ', phone: '12', role: '' })).toEqual(['name', 'phone', 'role'])
    expect(wrong({ ...several, people: ' ', role: '' })).toEqual(['people', 'role'])
  })
})
