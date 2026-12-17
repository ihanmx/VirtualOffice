/**
 * MOCK DATA — the organization's virtual office, the same for every role
 * (docs/ui/02-admin-dashboard and 03-mentor-dashboard "Virtual office").
 * TODO(realtime): replace with the live office state (PixiJS world + LiveKit).
 */
import type { OfficeSnapshot } from '@/shared/types/office'

export const officeMock: OfficeSnapshot = {
  name: 'Masar HQ',
  currentRoom: 'Lobby',
  onlineCount: 14,
  online: [
    { name: 'Omar Haddad', tone: 'purple', place: 'Studio A' },
    { name: 'Laila Mansour', tone: 'brown', place: 'Studio A' },
    { name: 'Karim Saeed', tone: 'red', place: 'Studio A' },
    { name: 'Nour Hassan', tone: 'teal', place: 'Studio A' },
    { name: 'Ahmed Samir', tone: 'brown', place: 'Lounge' },
    { name: 'Farida Aly', tone: 'navy', place: 'Lounge' },
    { name: 'Hany Fathy', tone: 'cyan', place: 'Mentor desks' },
    { name: 'Dina Fouad', tone: 'blue', place: 'Focus room' },
  ],
  call: [
    { name: 'Mona Adel', isYou: true, gradient: 'bg-linear-to-br from-brand-via to-brand-night' },
    { name: 'Tamer Gad', gradient: 'bg-linear-to-br from-success to-brand-night' },
  ],
  rooms: ['Lobby', 'Studio A', 'Lounge', 'Mentor desks', 'Focus room'],
}
