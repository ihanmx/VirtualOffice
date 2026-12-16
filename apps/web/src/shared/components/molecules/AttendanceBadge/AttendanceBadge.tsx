import { useTranslation } from 'react-i18next'
import {
  ATTENDANCE_TONES,
  attendanceLabelKey,
  type AttendanceStatus,
} from '@/shared/utils/attendance'
import { StatusBadge } from '../StatusBadge'

/** StatusBadge for an attendance status (colour + translated label). */
export function AttendanceBadge({
  status,
  className,
}: {
  status: AttendanceStatus
  className?: string
}) {
  const { t } = useTranslation()
  return (
    <StatusBadge tone={ATTENDANCE_TONES[status]} className={className}>
      {t(attendanceLabelKey(status))}
    </StatusBadge>
  )
}
