import { Button, Spinner } from '@/shared/components/atoms'
import { authContent } from '../../utils/auth.content'

export interface SessionStatusScreenProps {
  status: 'loading' | 'error'
  onRetry?: () => void
}

/** Full-page state while the session is checked, or when the server can't be reached. */
export function SessionStatusScreen({ status, onRetry }: SessionStatusScreenProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background p-6 text-center">
      {status === 'loading' ? (
        <Spinner size="lg" className="text-fg-primary" label={authContent.session.loading} />
      ) : (
        <>
          <p role="alert" className="max-w-sm text-body-1 text-fg-default">
            {authContent.session.failed}
          </p>
          <Button size="md" className="px-4" onClick={onRetry}>
            {authContent.session.retry}
          </Button>
        </>
      )}
    </main>
  )
}
