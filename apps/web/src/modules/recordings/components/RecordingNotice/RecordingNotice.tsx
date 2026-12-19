import { useTranslation } from 'react-i18next'
import { StatusBadge } from '@/shared/components/molecules'

/**
 * The recording notice (SRS §8.2, §11 privacy): shown to everyone in a room while it is being
 * recorded. Announced to screen readers when it appears.
 */
export function RecordingNotice({
  recording,
  failed,
}: {
  recording: { by: string } | null
  failed?: boolean
}) {
  const { t } = useTranslation()
  return (
    <span role="status" aria-live="assertive" className="contents">
      {recording && (
        <StatusBadge tone="error" className="text-body-3">
          {t('recordings.notice', { name: recording.by })}
        </StatusBadge>
      )}
      {failed && (
        <StatusBadge tone="warning" className="text-body-3">
          {t('recordings.actionFailed')}
        </StatusBadge>
      )}
    </span>
  )
}
