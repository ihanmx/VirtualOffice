import { Avatar, type AvatarTone } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'

export interface AvatarGroupProps {
  people: { name: string; tone?: AvatarTone }[]
  /** Avatars shown before "+N". */
  max?: number
  /** Accessible summary, e.g. "3 inside: Sara, Omar…". */
  label: string
  className?: string
}

/** Overlapping avatars (who is in a room / on a call). */
export function AvatarGroup({ people, max = 4, label, className }: AvatarGroupProps) {
  if (people.length === 0) return null
  const shown = people.slice(0, max)
  const rest = people.length - shown.length

  return (
    <span role="img" aria-label={label} className={cn('flex items-center', className)}>
      {shown.map((person, index) => (
        <Avatar
          // Two people can have the same name.
          key={`${person.name}-${index}`}
          name={person.name}
          tone={person.tone}
          size="sm"
          className="-ms-1.5 ring-2 ring-surface first:ms-0"
        />
      ))}
      {rest > 0 && (
        <span className="-ms-1.5 flex size-6 items-center justify-center rounded-full bg-background text-caption-1 text-fg-slate ring-2 ring-surface">
          +{rest}
        </span>
      )}
    </span>
  )
}
