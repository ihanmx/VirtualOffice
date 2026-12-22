import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { Alert, StatusBadge, type StatusTone } from '@/shared/components/molecules'
import { useNow } from '@/shared/hooks/useNow'
import { formatPhone } from '@/shared/utils/phone'
import { formatRelativeTime } from '@/shared/utils/relativeTime'
import type { OrganizationStatus, PlatformOrganization } from '../../api/platform.api'
import type { ReviewDecision } from '../../hooks/useOrganizations'

const TONES: Record<OrganizationStatus, StatusTone> = {
  pending: 'warning',
  active: 'success',
  rejected: 'error',
  suspended: 'error',
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-body-4 text-fg-slate">{label}</dt>
      <dd className="mt-1 text-body-3 break-words text-fg-default">{children || '—'}</dd>
    </div>
  )
}

export interface OrganizationCardProps {
  organization: PlatformOrganization
  onReview: (decision: ReviewDecision, organization: PlatformOrganization) => void
}

/** One company: who registered it, when, its size, and the decisions its status allows. */
export function OrganizationCard({ organization, onReview }: OrganizationCardProps) {
  const { t, i18n } = useTranslation()
  const now = useNow()
  const { name, status, contact, student_count, timezone, created_at, rejection_reason } =
    organization
  const canReject = status === 'pending'
  // A rejected company can still be approved later.
  const canApprove = canReject || status === 'rejected'

  return (
    <li className="flex flex-col gap-5 rounded-24 border border-line-strong bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="min-w-0 text-h6 font-bold break-words text-fg-default">{name}</h3>
        <StatusBadge tone={TONES[status]}>{t(`platform.status.${status}`)}</StatusBadge>
      </div>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Detail label={t('platform.contact')}>{contact?.name}</Detail>
        <Detail label={t('auth.phone')}>
          {contact?.phone && (
            <a
              href={`tel:${contact.phone}`}
              dir="ltr"
              className="text-fg-link hover:text-fg-link-hover"
            >
              {formatPhone(contact.phone)}
            </a>
          )}
        </Detail>
        <Detail label={t('auth.register.students')}>
          {student_count && <span dir="ltr">{student_count.replace('-', '–')}</span>}
        </Detail>
        <Detail label={t('platform.timezone')}>{timezone}</Detail>
        <Detail label={t('platform.registered')}>
          {created_at && (
            <time dateTime={created_at}>
              {formatRelativeTime(new Date(created_at), now, i18n.language)}
            </time>
          )}
        </Detail>
      </dl>

      {status === 'rejected' && rejection_reason && (
        <Alert tone="error">{t('platform.rejectedBecause', { reason: rejection_reason })}</Alert>
      )}

      {canApprove && (
        <div className="flex gap-3 max-sm:flex-col sm:justify-end">
          {canReject && (
            <Button
              variant="neutral"
              size="md"
              className="border-error px-6 text-fg-error"
              aria-label={t('platform.reject.label', { name })}
              onClick={() => onReview('reject', organization)}
            >
              {t('platform.reject.action')}
            </Button>
          )}
          <Button
            size="md"
            className="px-6"
            aria-label={t('platform.approve.label', { name })}
            onClick={() => onReview('approve', organization)}
          >
            {t('platform.approve.action')}
          </Button>
        </div>
      )}
    </li>
  )
}
