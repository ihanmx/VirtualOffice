import { Link } from 'react-router'
import { paths } from '@/app/router/paths'

export function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-label-2 font-semibold text-fg-primary">404</p>
      <h1 className="text-h5 font-semibold text-fg-default">Page not found</h1>
      <p className="text-body-3 text-fg-disabled">The page you are looking for does not exist.</p>
      <Link
        to={paths.home}
        className="text-label-2 font-medium text-fg-link underline-offset-4 hover:text-fg-link-hover hover:underline"
      >
        Back to home
      </Link>
    </main>
  )
}
