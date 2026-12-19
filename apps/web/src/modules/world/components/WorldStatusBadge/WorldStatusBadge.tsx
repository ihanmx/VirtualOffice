import { useTranslation } from 'react-i18next'
import { StatusBadge } from '@/shared/components/molecules'
import type { WorldStatus } from '../../types/world.types'

/** Shown in the office header only when the live world is not running. */
export function WorldStatusBadge({ status }: { status: WorldStatus }) {
  const { t } = useTranslation()
  if (status === 'connected') return null
  return (
    <span role="status" aria-live="polite">
      <StatusBadge tone={status === 'connecting' ? 'info' : 'warning'} className="text-body-3">
        {t(`world.status.${status}`)}
      </StatusBadge>
    </span>
  )
}
