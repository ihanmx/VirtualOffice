import { useTranslation } from 'react-i18next'
import { StatusBadge } from '@/shared/components/molecules'
import type { MediaStatus } from '../../utils/MediaSession'

/** Shown in the office header when calls can't connect, or a device was refused. */
export function MediaStatusBadge({ status, error }: { status: MediaStatus; error: string | null }) {
  const { t } = useTranslation()
  if (error) {
    return (
      <StatusBadge tone="warning" className="text-body-3">
        <span title={error}>{t('media.deviceError')}</span>
      </StatusBadge>
    )
  }
  if (status !== 'offline') return null
  return (
    <span role="status" aria-live="polite">
      <StatusBadge tone="warning" className="text-body-3">
        {t('media.offline')}
      </StatusBadge>
    </span>
  )
}
