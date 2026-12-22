import { useTranslation } from 'react-i18next'
import { Button } from '../../atoms'

export interface LoadMoreProps {
  hasMore: boolean
  isLoadingMore: boolean
  loadMore: () => void
}

/** "Load more" under a paged list (usePagedList); nothing once everything is shown. */
export function LoadMore({ hasMore, isLoadingMore, loadMore }: LoadMoreProps) {
  const { t } = useTranslation()
  if (!hasMore) return null
  return (
    <Button
      variant="neutral"
      size="md"
      className="self-center border-line-strong px-6"
      loading={isLoadingMore}
      onClick={loadMore}
    >
      {t('common.loadMore')}
    </Button>
  )
}
