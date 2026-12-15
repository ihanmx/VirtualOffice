import logoMark from '@/assets/brand/logo-mark.png'
import { cn } from '@/shared/utils/cn'

export interface LogoProps {
  /** `light` = white wordmark (dark backgrounds), `dark` = dark wordmark (light backgrounds). */
  tone?: 'light' | 'dark'
  className?: string
}

/** Brand logo: the C mark (cropped from the exported 3D logo) + "cirvo" wordmark in Manrope. */
export function Logo({ tone = 'dark', className }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <img src={logoMark} alt="" aria-hidden="true" className="h-8.5 w-auto" />
      <span
        className={cn(
          'font-brand text-[1.625rem] leading-none font-semibold',
          tone === 'light' ? 'text-white' : 'text-fg-default',
        )}
      >
        cirvo
      </span>
    </span>
  )
}
