import { useInfiniteQuery, type QueryKey } from '@tanstack/react-query'
import { useMemo } from 'react'
import type { Paginated } from '@/services/api'

/** What usePagedList returns, for components that draw such a list. */
export type PagedList<T> = ReturnType<typeof usePagedList<T>>

/** A long list loaded one page at a time ("Load more"), instead of every page at once. */
export function usePagedList<T>(
  queryKey: QueryKey,
  fetchPage: (page: number) => Promise<Paginated<T>>,
  options: { enabled?: boolean; refetchInterval?: number } = {},
) {
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: 1,
    getNextPageParam: ({ meta }, _pages, page) =>
      meta.last_page && page < meta.last_page ? page + 1 : undefined,
    ...options,
  })
  const pages = query.data?.pages
  const items = useMemo(() => pages?.flatMap((page) => page.items) ?? [], [pages])

  return {
    items,
    /** `meta` of the first page (totals, counters). */
    meta: pages?.[0]?.meta,
    isPending: query.isPending,
    // A failed background refresh keeps the list on screen.
    isError: query.isError && !query.data,
    error: query.error,
    refetch: () => void query.refetch(),
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMore: () => void query.fetchNextPage(),
  }
}
