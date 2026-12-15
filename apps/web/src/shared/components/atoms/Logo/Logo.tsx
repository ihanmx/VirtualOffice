import logoMark from '@/assets/brand/logo-mark.png'
import { cn } from '@/shared/utils/cn'

export interface LogoProps {
  /** `light` = white wordmark (dark backgrounds), `dark` = dark wordmark (light backgrounds). */
  tone?: 'light' | 'dark'
  className?: string
}

/**
 * Brand logo. The mark is an interim crop from the auth screen;
 * TODO(design): replace with the exported SVG logo.
 */
export function Logo({ tone = 'dark', className }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <img src={logoMark} alt="" aria-hidden="true" className="size-8" />
      <span
        className={cn(
          'text-h6 font-semibold tracking-wide',
          tone === 'light' ? 'text-white' : 'text-fg-default',
        )}
      >
        cirvo
      </span>
    </span>
  )
}
