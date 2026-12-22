import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export interface ActionRowProps {
  title: string
  description?: string
  /** The button that does it. */
  children: ReactNode
  className?: string
}

/** Settings row for one action: what it does, and its button. */
export function ActionRow({ title, description, children, className }: ActionRowProps) {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-4', className)}>
      <div className="min-w-0 flex-1 basis-60">
        <p className="text-body-2 text-fg-default">{title}</p>
        {description && <p className="mt-1 text-body-2 text-fg-slate">{description}</p>}
      </div>
      {children}
    </div>
  )
}
