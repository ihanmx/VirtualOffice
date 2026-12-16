/** MOCK DATA — UI stage only (docs/ui/02-admin-dashboard/Access Link.png). TODO(api): GET /access-links. */
import type { AccessLink, AccessLinkStats } from '../types/admin.types'

export const accessLinkStats: AccessLinkStats = { guestsThisMonth: 27, revoked: 4 }

export const accessLinks: AccessLink[] = [
  {
    id: 'l1',
    url: 'cirvo.app/w/masar-hq',
    type: 'private',
    destination: 'Masar HQ',
    uses: 0,
    status: 'active',
  },
  {
    id: 'l2',
    url: 'cirvo.app/g/open-day',
    type: 'guest',
    destination: 'Guest booth',
    expiresAt: '2026-12-08',
    uses: 7,
    cap: 20,
    status: 'active',
  },
  {
    id: 'l3',
    url: 'cirvo.app/i/8f2k…',
    type: 'invitation',
    destination: 'Backend team',
    expiresAt: '2026-12-05',
    uses: 0,
    cap: 1,
    status: 'active',
  },
  {
    id: 'l4',
    url: 'cirvo.app/p/x91…',
    type: 'passwordless',
    destination: 'Studio A',
    expiresInMin: 15,
    uses: 1,
    cap: 1,
    status: 'used',
  },
  {
    id: 'l5',
    url: 'cirvo.app/g/nov-demo',
    type: 'guest',
    destination: 'Reception',
    expiresAt: '2026-11-28',
    uses: 20,
    cap: 20,
    status: 'expired',
  },
]
