import { cn } from '@/shared/utils/cn'
import { avatarToneFor, initialsOf, type AvatarTone } from './avatar.utils'

const tones: Record<AvatarTone, string> = {
  pastel: 'bg-surface-primary text-fg-primary',
  purple: 'bg-brand-from text-white',
  blue: 'bg-brand-to text-white',
  cyan: 'bg-brand-via text-white',
  green: 'bg-success text-white',
  teal: 'bg-action-secondary text-white',
  brown: 'bg-warning-hover text-white',
  red: 'bg-error text-white',
  navy: 'bg-info text-white',
}

const sizes = {
  sm: 'size-6 text-caption-1',
  md: 'size-9 text-body-3',
  lg: 'size-10 text-body-3',
}

export interface AvatarProps {
  name: string
  /** Defaults to a stable colour derived from the name. */
  tone?: AvatarTone
  size?: keyof typeof sizes
  className?: string
}

/** Round initials avatar. No photos yet. */
export function Avatar({ name, tone, size = 'lg', className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-semibold',
        sizes[size],
        tones[tone ?? avatarToneFor(name)],
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  )
}
