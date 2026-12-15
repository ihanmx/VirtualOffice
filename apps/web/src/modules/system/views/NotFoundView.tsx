import { Link } from 'react-router'
import { paths } from '@/app/router/paths'

export function NotFoundView() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-sm font-medium text-primary">404</p>
      <h1 className="text-2xl font-semibold text-foreground">Page not found</h1>
      <p className="text-muted-foreground">The page you are looking for does not exist.</p>
      <Link to={paths.home} className="text-primary underline-offset-4 hover:underline">
        Back to home
      </Link>
    </main>
  )
}
