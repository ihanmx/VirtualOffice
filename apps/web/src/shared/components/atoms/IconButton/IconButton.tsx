import type { ComponentProps } from 'react'
import { cn } from '@/shared/utils/cn'

export interface IconButtonProps extends ComponentProps<'button'> {
  /** Required: icon-only buttons need an accessible name. */
  'aria-label': string
}

/** Square 40px icon button (theme, notifications, language…) — gray tile with a subtle border. */
export function IconButton({ className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-8 border border-line-subtle bg-background text-fg-default transition-colors hover:bg-action-ghost-hover [&_svg]:size-5',
        className,
      )}
      {...props}
    />
  )
}
