import { useTranslation } from 'react-i18next'
import { StatusBadge, type StatusTone } from '@/shared/components/molecules'
import type { TrackerStatus } from '../../types/attendance.types'

const TONES: Partial<Record<TrackerStatus, StatusTone>> = {
  counting: 'success',
  joining: 'info',
  waiting: 'info',
  notScheduled: 'info',
  offline: 'warning',
}

/** "Attendance is counting" / "Offline — reconnecting"… shown in the office header. */
export function TrackerStatusBadge({ status }: { status: TrackerStatus }) {
  const { t } = useTranslation()
  const tone = TONES[status]
  if (!tone) return null
  return (
    <span role="status" aria-live="polite">
      <StatusBadge tone={tone} className="text-body-3">
        {t(`attendance.tracker.${status}`)}
      </StatusBadge>
    </span>
  )
}
