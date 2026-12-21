import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils/cn'
import { Skeleton } from '../../atoms'

export type SkeletonLayout = 'table' | 'cards' | 'calendar' | 'dashboard' | 'chat'

function Rows({ count = 6 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-3 rounded-24 bg-surface p-4 sm:p-5">
      <Skeleton className="h-5 w-40" />
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 border-b border-line-subtle py-2 last:border-b-0"
        >
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="hidden h-4 w-24 sm:block" />
          <Skeleton className="hidden h-4 w-20 md:block" />
        </div>
      ))}
    </div>
  )
}

function Cards({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col gap-3 rounded-24 bg-surface p-5">
          <Skeleton className="h-24 w-full rounded-16" />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  )
}

function Stats() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex flex-col gap-3 rounded-24 bg-surface p-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-16" />
        </div>
      ))}
    </div>
  )
}

/**
 * Grey placeholders in the shape of a page while its data loads (instead of a spinner).
 * Screen readers hear `label` once.
 */
export function PageSkeleton({
  layout = 'table',
  label,
  header = false,
  className,
}: {
  layout?: SkeletonLayout
  /** Also a title and subtitle placeholder (when the whole page is loading). */
  header?: boolean
  /** What is loading, e.g. "Loading attendance…"; defaults to "Loading…". */
  label?: string
  className?: string
}) {
  const { t } = useTranslation()
  return (
    <div role="status" aria-busy="true" className={cn('flex flex-col gap-6', className)}>
      <span className="sr-only">{label ?? t('common.loading')}</span>
      {header && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
      )}
      {layout === 'table' && <Rows />}
      {layout === 'cards' && <Cards />}
      {layout === 'dashboard' && (
        <>
          <Stats />
          <div className="grid gap-6 lg:grid-cols-2">
            <Rows count={4} />
            <Rows count={4} />
          </div>
        </>
      )}
      {layout === 'calendar' && (
        <div className="grid grid-cols-7 gap-2 rounded-24 bg-surface p-4">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton className="h-4 w-10" />
              <Skeleton className={cn('w-full', i % 2 ? 'h-24' : 'h-40')} />
              <Skeleton className="h-16 w-full" />
            </div>
          ))}
        </div>
      )}
      {layout === 'chat' && (
        <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
          <Rows count={5} />
          <div className="flex flex-col gap-3 rounded-24 bg-surface p-5">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className={cn('h-10', i % 2 ? 'w-1/2 self-end' : 'w-2/3')} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
