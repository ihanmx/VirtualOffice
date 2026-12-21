import { Button, Skeleton } from '@/shared/components/atoms'
import { PageSkeleton } from '@/shared/components/molecules'
import { authContent } from '../../utils/auth.content'

export interface SessionStatusScreenProps {
  status: 'loading' | 'error'
  onRetry?: () => void
}

/** Full-page skeleton while the session is checked, or the error when the server can't be reached. */
export function SessionStatusScreen({ status, onRetry }: SessionStatusScreenProps) {
  if (status === 'loading') {
    // The shape of the app (sidebar + page) while the session is checked.
    return (
      <main className="flex min-h-dvh gap-6 bg-background p-4 sm:p-6">
        <Skeleton className="hidden w-60 shrink-0 rounded-24 lg:block" />
        <PageSkeleton
          header
          layout="dashboard"
          label={authContent.session.loading}
          className="flex-1"
        />
      </main>
    )
  }
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background p-6 text-center">
      <p role="alert" className="max-w-sm text-body-1 text-fg-default">
        {authContent.session.failed}
      </p>
      <Button size="md" className="px-4" onClick={onRetry}>
        {authContent.session.retry}
      </Button>
    </main>
  )
}
