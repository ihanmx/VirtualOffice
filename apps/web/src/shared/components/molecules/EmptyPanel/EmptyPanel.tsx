import type { ReactNode } from 'react'

/** White block shown instead of an empty list, with an optional way to start. */
export function EmptyPanel({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-5 rounded-24 bg-surface px-6 py-16 text-center">
      <p className="max-w-120 text-body-2 text-fg-slate">{children}</p>
      {action}
    </div>
  )
}
