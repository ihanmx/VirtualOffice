import { useTranslation } from 'react-i18next'
import { generatePath, Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Alert } from '@/shared/components/molecules'
import { useNow } from '@/shared/hooks/useNow'
import { formatRelativeTime } from '@/shared/utils/relativeTime'
import type { PlatformOrganization } from '../../api/platform.api'
import { Detail } from '../Detail'
import { OrganizationActions, type OrganizationActionsProps } from '../OrganizationActions'
import { OrganizationStatusBadge } from '../OrganizationStatusBadge'
import { PhoneLink } from '../PhoneLink'

export interface OrganizationCardProps {
  organization: PlatformOrganization
  onReview: OrganizationActionsProps['onReview']
}

/** One company: who registered it, when, its size, and the decisions its status allows. */
export function OrganizationCard({ organization, onReview }: OrganizationCardProps) {
  const { t, i18n } = useTranslation()
  const now = useNow()
  const { id, name, status, contact, student_count, timezone, created_at, rejection_reason } =
    organization

  return (
    <li className="flex flex-col gap-5 rounded-24 border border-line-strong bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="min-w-0 text-h6 font-bold break-words text-fg-default">
          <Link
            to={generatePath(paths.platform.organization, { organizationId: id })}
            className="hover:text-fg-link-hover"
          >
            {name}
          </Link>
        </h3>
        <OrganizationStatusBadge status={status} />
      </div>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Detail label={t('platform.contact')}>{contact?.name}</Detail>
        <Detail label={t('auth.phone')}>
          {contact?.phone && <PhoneLink phone={contact.phone} />}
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

      <div className="flex gap-3 max-sm:flex-col sm:justify-end">
        <OrganizationActions organization={organization} onReview={onReview} />
      </div>
    </li>
  )
}
