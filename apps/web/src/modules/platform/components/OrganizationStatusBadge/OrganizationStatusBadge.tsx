import { useTranslation } from 'react-i18next'
import { StatusBadge, type StatusTone } from '@/shared/components/molecules'
import type { OrganizationStatus } from '../../api/platform.api'

const TONES: Record<OrganizationStatus, StatusTone> = {
  pending: 'warning',
  active: 'success',
  rejected: 'error',
  suspended: 'error',
}

export function OrganizationStatusBadge({ status }: { status: OrganizationStatus }) {
  const { t } = useTranslation()
  return <StatusBadge tone={TONES[status]}>{t(`platform.status.${status}`)}</StatusBadge>
}
