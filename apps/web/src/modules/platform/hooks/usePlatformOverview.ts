import { useQuery } from '@tanstack/react-query'
import { overviewApi } from '../api/overview.api'
import { platformKeys } from '../api/platform.api'

/** The platform in numbers. */
export function usePlatformOverview() {
  return useQuery({ queryKey: platformKeys.overview, queryFn: overviewApi.get })
}
