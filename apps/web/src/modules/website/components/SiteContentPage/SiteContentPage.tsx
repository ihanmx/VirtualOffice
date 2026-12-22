import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { z } from 'zod'
import { AsyncContent } from '@/shared/components/molecules'
import type { SkeletonLayout } from '@/shared/components/molecules/PageSkeleton'
import type { SitePage } from '../../api/website.api'
import { useSiteContent } from '../../hooks/useSiteContent'

export interface SiteContentPageProps<T> {
  page: SitePage
  schema: z.ZodType<T>
  skeleton?: SkeletonLayout
  children: (content: T) => ReactNode
}

/** A page written entirely by the backend: skeleton, error with retry, then the content. */
export function SiteContentPage<T>({ page, schema, skeleton, children }: SiteContentPageProps<T>) {
  const { t } = useTranslation()
  const query = useSiteContent(page, schema)

  if (query.data) return <>{children(query.data)}</>
  return (
    <div className="web-container min-h-[60dvh] py-14">
      <AsyncContent
        isPending={query.isPending}
        isError={query.isError}
        onRetry={() => void query.refetch()}
        loadingLabel={t('common.loading')}
        errorMessage={t('site.loadFailed')}
        skeleton={skeleton}
      >
        {null}
      </AsyncContent>
    </div>
  )
}
