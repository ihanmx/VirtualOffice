import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Avatar } from '@/shared/components/atoms'
import { AttendanceBadge, Panel } from '@/shared/components/molecules'
import { useReviewQueue } from '../../hooks/useOverview'

/** "Needs your review": attendance records waiting for an admin decision (mock). */
export function ReviewQueue() {
  const review = useReviewQueue()
  const { t } = useTranslation()

  return (
    <Panel
      title={t('admin.overview.review.title')}
      action={
        <Link
          to={paths.admin.attendanceToday}
          className="text-body-4 text-brand-to hover:text-fg-link-hover"
        >
          {t('admin.overview.review.openAll')}
        </Link>
      }
      className="h-full"
    >
      <ul className="flex flex-col gap-5">
        {review.map((item) => (
          <li key={item.name} className="flex items-center gap-2">
            <Avatar name={item.name} tone={item.tone} />
            <div className="min-w-0">
              <AttendanceBadge status={item.status} />
              <p className="mt-1 text-body-1 font-semibold text-fg-default">{item.name}</p>
              <p className="text-body-4 text-fg-default">{item.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
