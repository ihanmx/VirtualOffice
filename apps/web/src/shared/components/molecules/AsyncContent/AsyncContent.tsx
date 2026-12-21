import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../atoms'
import { PageSkeleton, type SkeletonLayout } from '../PageSkeleton'

export interface AsyncContentProps {
  isPending: boolean
  isError: boolean
  onRetry: () => void
  /** What failed to load, e.g. "We couldn't load attendance." */
  errorMessage: string
  loadingLabel: string
  /** The shape of the placeholder while loading (default: a table). */
  skeleton?: SkeletonLayout
  children: ReactNode
}

/** Loading skeleton / error with retry / content — for any block filled from the API. */
export function AsyncContent({
  isPending,
  isError,
  onRetry,
  errorMessage,
  loadingLabel,
  skeleton = 'table',
  children,
}: AsyncContentProps) {
  const { t } = useTranslation()
  if (isPending) {
    return <PageSkeleton layout={skeleton} label={loadingLabel} />
  }
  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <p role="alert" className="text-body-2 text-fg-default">
          {errorMessage}
        </p>
        <Button size="md" className="px-4" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      </div>
    )
  }
  return <>{children}</>
}
