import { expect, it } from 'vitest'
import { paths } from '@/app/router/paths'
import { notificationLink } from './notificationLink'

it.each([
  ['guest.waiting', paths.admin.office],
  ['correction_request.created', paths.admin.attendanceToday],
  // Not in the app's list: the page of its subject.
  ['support_access.requested', paths.admin.supportAccess],
  ['schedule.assigned', paths.admin.schedules],
  ['something.else', undefined],
])('takes an admin from %s to its page', (kind, page) => {
  expect(notificationLink(kind, undefined, 'org_admin')).toBe(page)
})
