import { cn } from '@/shared/utils/cn'
import { Avatar, type AvatarTone } from '../../atoms'

export interface UserChipProps {
  name: string
  /** Second line, e.g. role. */
  caption?: string
  tone?: AvatarTone
  className?: string
}

/** Avatar + name + caption (top bar user, sidebar footer, lists). */
export function UserChip({ name, caption, tone = 'pastel', className }: UserChipProps) {
  return (
    <span className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <Avatar name={name} tone={tone} />
      <span className="min-w-0">
        <span className="block truncate text-body-3 font-semibold text-fg-default">{name}</span>
        {caption && <span className="block truncate text-body-4 text-fg-slate">{caption}</span>}
      </span>
    </span>
  )
}
