import type { StatusTone } from '@/shared/components/molecules'
import type { ReviewStatus, TeamFilter } from '../types/admin.types'

export const TEAM_FILTERS: TeamFilter[] = ['all', 'frontend', 'backend', 'uiux']

/** Badge colour per attendance review status. */
export const REVIEW_TONES: Record<ReviewStatus, StatusTone> = {
  pending: 'info',
  partial: 'info',
  late: 'warning',
  absent: 'error',
}
