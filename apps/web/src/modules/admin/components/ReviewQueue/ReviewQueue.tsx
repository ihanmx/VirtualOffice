import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Avatar, Button } from '@/shared/components/atoms'
import { AsyncContent, AttendanceBadge, Panel } from '@/shared/components/molecules'
import { cn } from '@/shared/utils/cn'
import { formatDate } from '@/shared/utils/dates'
import { useReviewQueue } from '../../hooks/useOverview'
import type { ReviewItem } from '../../types/admin.types'

export interface ReviewQueueProps {
  /** With both, each request gets Correct and Dismiss (Today's attendance). */
  onCorrect?: (item: ReviewItem) => void
  onDismiss?: (item: ReviewItem) => void
  /** The record being corrected (its row pulses). */
  pendingId?: string
}

/** "Needs your review": attendance records waiting for an admin decision. */
export function ReviewQueue({ onCorrect, onDismiss, pendingId }: ReviewQueueProps) {
  const { t, i18n } = useTranslation()
  const { items, isPending, isError, refetch } = useReviewQueue()
  const actionable = !!onCorrect && !!onDismiss

  return (
    <Panel
      title={t('admin.overview.review.title')}
      action={
        !actionable && (
          <Link
            to={paths.admin.attendanceToday}
            className="text-body-4 text-brand-to hover:text-fg-link-hover"
          >
            {t('admin.overview.review.openAll')}
          </Link>
        )
      }
      className="h-full"
    >
      <AsyncContent
        isPending={isPending}
        isError={isError}
        onRetry={() => void refetch()}
        loadingLabel={t('common.loading')}
        errorMessage={t('admin.overview.review.loadFailed')}
      >
        {items.length === 0 ? (
          <p className="text-body-3 text-fg-slate">{t('admin.overview.review.empty')}</p>
        ) : (
          <ul className="flex flex-col gap-5">
            {items.map((item) => (
              <li
                key={item.id}
                className={cn(
                  'flex flex-wrap items-center justify-between gap-3',
                  item.attendanceId === pendingId && 'animate-pulse opacity-60',
                )}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Avatar name={item.name} tone={item.tone} />
                  <div className="min-w-0">
                    <AttendanceBadge status={item.status} />
                    <p className="mt-1 text-body-1 font-semibold text-fg-default">{item.name}</p>
                    <p className="text-body-4 text-fg-slate">
                      {[item.session, formatDate(`${item.date}T00:00`, i18n.language)]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <p className="text-body-4 text-fg-default">{item.detail}</p>
                    {item.requestedBy && (
                      <p className="text-body-4 text-fg-slate">
                        {t('admin.overview.review.requestedBy', { name: item.requestedBy })}
                      </p>
                    )}
                  </div>
                </div>
                {actionable && (
                  <div className="flex gap-2">
                    <Button size="md" className="px-4" onClick={() => onCorrect(item)}>
                      {t('admin.attendance.correct')}
                    </Button>
                    <Button
                      variant="neutral"
                      size="md"
                      className="border-line-strong px-4"
                      onClick={() => onDismiss(item)}
                    >
                      {t('admin.attendance.dismiss')}
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </AsyncContent>
    </Panel>
  )
}
