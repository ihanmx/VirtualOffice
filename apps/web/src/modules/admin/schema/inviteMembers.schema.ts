import { z } from 'zod'
import { DEFAULT_PHONE_COUNTRY, isValidPhone, toE164 } from '@/shared/utils/phone'
import { ORG_ROLES } from '../utils/admin.constants'

export const MEMBER_NAME_MAX = 120

export const INVITE_MODES = ['one', 'several'] as const
export type InviteMode = (typeof INVITE_MODES)[number]

export interface InvitedPerson {
  name: string
  /** E.164, e.g. +201055550101. */
  phone: string
}

/** Invisible direction marks that come with numbers copied from chats and Arabic text. */
const DIRECTION_MARKS = /[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g

/** "Sara Nabil, +20 10 5555 0101" → the person; null when the name or the number is missing. */
function readPerson(line: string): InvitedPerson | null {
  const [, name = '', number = ''] =
    /^(.*?)[\s,،;:-]*(\+[^+]+)$/.exec(line.replace(DIRECTION_MARKS, '').trim()) ?? []
  const phone = toE164(DEFAULT_PHONE_COUNTRY, number)
  return name.trim() && name.length <= MEMBER_NAME_MAX && phone
    ? { name: name.trim(), phone }
    : null
}

/** The list of people, one per line: who was read (each number once) and the lines that were not. */
export function readPeople(text: string): { people: InvitedPerson[]; badLines: number[] } {
  const people = new Map<string, InvitedPerson>()
  const badLines: number[] = []
  text.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return
    const person = readPerson(line)
    if (!person) badLines.push(index + 1)
    else if (!people.has(person.phone)) people.set(person.phone, person)
  })
  return { people: [...people.values()], badLines }
}

/** Add one person (name + phone) or several (a list). Messages are i18n keys. */
export const inviteMembersSchema = z
  .object({
    mode: z.enum(INVITE_MODES),
    name: z.string().trim().max(MEMBER_NAME_MAX),
    country: z.string(),
    phone: z.string(),
    /** Several people, one per line: "Name, +phone". */
    people: z.string(),
    /** Team id; empty = no team. */
    team: z.string(),
    role: z.string(),
  })
  .superRefine((form, ctx) => {
    const issue = (path: keyof typeof form, message: string) =>
      ctx.addIssue({ code: 'custom', path: [path], message })
    if (form.mode === 'one') {
      if (!form.name) issue('name', 'accessLink.errors.name')
      if (!isValidPhone(form.country, form.phone)) issue('phone', 'accessLink.errors.phone')
    } else {
      const { people, badLines } = readPeople(form.people)
      if (badLines.length) issue('people', 'admin.members.inviteDialog.errors.lines')
      else if (!people.length) issue('people', 'admin.members.inviteDialog.errors.people')
    }
    if (!(ORG_ROLES as string[]).includes(form.role)) issue('role', 'accessLink.errors.role')
  })

export type InviteMembersForm = z.infer<typeof inviteMembersSchema>
