import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export interface PageHeaderProps {
  title: string
  subtitle?: ReactNode
  /** Buttons on the end side (Invite, Export…). */
  actions?: ReactNode
  className?: string
}

/** Dashboard page title + subtitle + actions. */
export function PageHeader({ title, subtitle, actions, className }: PageHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-4', className)}>
      <div>
        <h2 className="text-h4 font-bold text-fg-default lg:text-h3">{title}</h2>
        {subtitle && <p className="mt-2 text-body-1 text-fg-slate">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  )
}
