import { env } from '@/config/env'

/** Temporary landing view for the foundation sprint; replaced once the UI screens are built. */
export function HomePlaceholderPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <h1 className="text-h5 font-semibold text-fg-default">{env.appName}</h1>
    </main>
  )
}
