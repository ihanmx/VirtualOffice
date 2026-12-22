import type { ReactNode } from 'react'

/** Label over its value, inside a `<dl>`; a dash when there is nothing. */
export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-body-4 text-fg-slate">{label}</dt>
      <dd className="mt-1 text-body-3 break-words text-fg-default">{children || '—'}</dd>
    </div>
  )
}

/** Label and value on one line, divided from the next one, inside a `<dl>`. */
export function DetailRow({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line-subtle py-3 text-body-3 last:border-b-0">
      <dt className="min-w-0 break-words text-fg-slate">{label}</dt>
      <dd className="shrink-0 text-fg-default">{children}</dd>
    </div>
  )
}
