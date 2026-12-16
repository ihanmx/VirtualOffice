import type { AvatarTone } from '@/shared/components/atoms'

export type TeamFilter = 'all' | 'frontend' | 'backend' | 'uiux'
export type DayFilter = 'today' | 'yesterday'

export interface Person {
  name: string
  tone?: AvatarTone
}

export interface OverviewStats {
  present: number
  expected: number
  onTime: number
  onTimeTrend: number
  late: number
  lateTrend: number
  absent: number
  pending: number
}

export interface ContactRow extends Person {
  phone: string
}

export type ReviewStatus = 'pending' | 'partial' | 'late' | 'absent'

export interface ReviewItem extends Person {
  status: ReviewStatus
  detail: string
}

export interface LiveMember extends Person {
  place: string
  state: 'conversation' | 'available'
}

export interface TeamScore {
  team: string
  punctual: number
  /** Bar colour class. */
  color: string
}

export interface OnlineMember extends Person {
  place: string
}

export interface CallParticipant extends Person {
  /** Shown on the tile instead of the name (e.g. "You"). */
  isYou?: boolean
  /** Tile gradient class. */
  gradient: string
}

export type AccessLinkType = 'private' | 'guest' | 'invitation' | 'passwordless'
