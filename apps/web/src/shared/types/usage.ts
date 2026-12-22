export type UsageKey = 'seats' | 'spaces' | 'rooms' | 'storage' | 'guestMinutes'

/** One plan limit and how much of it is used. */
export interface UsageMeter {
  key: UsageKey
  used: number
  /** null = unlimited. */
  limit: number | null
  /** Unit shown after both numbers, e.g. "GB". */
  unit?: string
}
