import { env } from '@/config/env'

/** Temporary landing view for the foundation sprint; replaced once the UI screens are built. */
export function HomePlaceholderView() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <h1 className="text-2xl font-semibold text-foreground">{env.appName}</h1>
    </main>
  )
}
