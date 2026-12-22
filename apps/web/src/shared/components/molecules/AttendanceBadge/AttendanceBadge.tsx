import { useTranslation } from 'react-i18next'
import {
  ATTENDANCE_TONES,
  attendanceLabelKey,
  type AttendanceStatus,
} from '@/shared/utils/attendance'
import { StatusBadge } from '../StatusBadge'

/**
 * StatusBadge for an attendance status (colour + translated label). With `final={false}` an absent
 * member is "Not joined yet": not Absent until the session and its verification window have ended
 * (SRS §5.3).
 */
export function AttendanceBadge({
  status,
  final = true,
  className,
}: {
  status: AttendanceStatus
  final?: boolean
  className?: string
}) {
  const { t } = useTranslation()
  if (!final && status === 'absent') {
    return (
      <StatusBadge tone="info" className={className}>
        {t('attendance.notJoinedYet')}
      </StatusBadge>
    )
  }
  return (
    <StatusBadge tone={ATTENDANCE_TONES[status]} className={className}>
      {t(attendanceLabelKey(status))}
    </StatusBadge>
  )
}
