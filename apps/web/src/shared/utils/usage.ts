import type { UsageMeter } from '../types/usage'

const GB = 1_000_000_000

type Meter = Pick<UsageMeter, 'used' | 'limit'>

/** Usage and limits as the API sends them (the organization's billing doesn't count rooms). */
export interface ApiUsage {
  seats: Meter
  workspaces: Meter
  rooms?: Meter
  storage_bytes: Meter
  guest_minutes: Meter
}

/** API usage → the bars of UsagePanel; storage in GB with one decimal. */
export const toUsageMeters = (usage: ApiUsage): UsageMeter[] => [
  { key: 'seats', ...usage.seats },
  { key: 'spaces', ...usage.workspaces },
  ...(usage.rooms ? [{ key: 'rooms' as const, ...usage.rooms }] : []),
  {
    key: 'storage',
    used: Math.round((usage.storage_bytes.used / GB) * 10) / 10,
    limit: usage.storage_bytes.limit === null ? null : usage.storage_bytes.limit / GB,
    unit: 'GB',
  },
  { key: 'guestMinutes', ...usage.guest_minutes },
]
