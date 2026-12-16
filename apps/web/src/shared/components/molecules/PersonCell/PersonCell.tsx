import type { ReactNode } from 'react'
import { Avatar, type AvatarTone } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'

export interface PersonCellProps {
  name: string
  tone?: AvatarTone
  /** Second line: team, role, phone… */
  subtitle?: ReactNode
  /** `md` = 36px avatar (attendance), `sm` = 32px (most tables). */
  size?: 'sm' | 'md'
  className?: string
}

/** Avatar + name + muted second line — the "Member" cell of every dashboard table. */
export function PersonCell({ name, tone, subtitle, size = 'sm', className }: PersonCellProps) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <Avatar
        name={name}
        tone={tone}
        size={size === 'md' ? 'md' : 'sm'}
        className={size === 'sm' ? 'size-8' : undefined}
      />
      <span className="min-w-0">
        <span className={cn('block', size === 'md' && 'text-body-2')}>{name}</span>
        {subtitle && <span className="block text-body-4 text-fg-slate">{subtitle}</span>}
      </span>
    </span>
  )
}
