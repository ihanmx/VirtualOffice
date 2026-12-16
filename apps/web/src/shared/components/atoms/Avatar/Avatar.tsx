import { Avatar as RadixAvatar } from 'radix-ui'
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
  /** Profile photo; initials show while it loads or if it fails. */
  src?: string
  /** Defaults to a stable colour derived from the name. */
  tone?: AvatarTone
  size?: keyof typeof sizes
  className?: string
}

/** Round avatar (Radix Avatar): photo with initials fallback. */
export function Avatar({ name, src, tone, size = 'lg', className }: AvatarProps) {
  return (
    <RadixAvatar.Root
      aria-hidden="true"
      className={cn('inline-flex shrink-0 overflow-hidden rounded-full', sizes[size], className)}
    >
      {src && <RadixAvatar.Image src={src} alt="" className="size-full object-cover" />}
      <RadixAvatar.Fallback
        className={cn(
          'flex size-full items-center justify-center font-semibold',
          tones[tone ?? avatarToneFor(name)],
        )}
      >
        {initialsOf(name)}
      </RadixAvatar.Fallback>
    </RadixAvatar.Root>
  )
}
