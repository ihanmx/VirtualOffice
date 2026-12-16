/** MOCK DATA — UI stage only (docs/ui/02-admin-dashboard/Rooms.png). TODO(api): GET /rooms. */
import type { Room } from '../types/admin.types'
import { rulesFor } from './rooms'

export const rooms: Room[] = [
  {
    id: 'r1',
    name: 'Reception',
    access: 'public',
    rules: rulesFor('public'),
    inside: [
      { name: 'Youssef Kamal', tone: 'cyan' },
      { name: 'Sara Nabil', tone: 'blue' },
      { name: 'Omar Haddad', tone: 'purple' },
    ],
  },
  {
    id: 'r2',
    name: 'Studio A',
    access: 'public',
    rules: { ...rulesFor('public'), recording: true },
    inside: [
      { name: 'Hany Fathy', tone: 'teal' },
      { name: 'Nour Hassan', tone: 'green' },
      { name: 'Karim Saeed', tone: 'red' },
      { name: 'Laila Mansour', tone: 'brown' },
    ],
  },
  {
    id: 'r3',
    name: 'Focus room',
    access: 'private',
    rules: rulesFor('private'),
    inside: [{ name: 'Mariam Tarek', tone: 'blue' }],
  },
  {
    id: 'r4',
    name: 'Lounge',
    access: 'public',
    rules: rulesFor('public'),
    inside: [
      { name: 'Farida Aly', tone: 'brown' },
      { name: 'Ahmed Samir', tone: 'teal' },
    ],
  },
  {
    id: 'r5',
    name: 'Mentor desks',
    access: 'members',
    rules: rulesFor('members'),
    inside: [
      { name: 'Hany Fathy', tone: 'teal' },
      { name: 'Laila Mansour', tone: 'brown' },
      { name: 'Omar Haddad', tone: 'purple' },
    ],
  },
  { id: 'r6', name: 'Guest booth', access: 'guests', rules: rulesFor('guests'), inside: [] },
]
