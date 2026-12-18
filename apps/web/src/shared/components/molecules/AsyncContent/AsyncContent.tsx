import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Spinner } from '../../atoms'

export interface AsyncContentProps {
  isPending: boolean
  isError: boolean
  onRetry: () => void
  /** What failed to load, e.g. "We couldn't load attendance." */
  errorMessage: string
  loadingLabel: string
  children: ReactNode
}

/** Loading spinner / error with retry / content — for any block filled from the API. */
export function AsyncContent({
  isPending,
  isError,
  onRetry,
  errorMessage,
  loadingLabel,
  children,
}: AsyncContentProps) {
  const { t } = useTranslation()
  if (isPending) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" className="text-fg-primary" label={loadingLabel} />
      </div>
    )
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
