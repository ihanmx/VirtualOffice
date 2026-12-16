import logoMark from '@/assets/brand/logo-mark.png'
import { cn } from '@/shared/utils/cn'

export interface LogoProps {
  /** `light` = white wordmark (dark backgrounds), `dark` = dark wordmark (light backgrounds). */
  tone?: 'light' | 'dark'
  /** md = auth panel, sm = website navbar. */
  size?: 'sm' | 'md'
  className?: string
}

/** Brand logo: the C mark (cropped from the exported 3D logo) + "cirvo" wordmark in Manrope. */
export function Logo({ tone = 'dark', size = 'md', className }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center', size === 'sm' ? 'gap-2' : 'gap-3', className)}>
      <img
        src={logoMark}
        alt=""
        aria-hidden="true"
        className={cn('w-auto', size === 'sm' ? 'h-8' : 'h-8.5')}
      />
      <span
        className={cn(
          'font-brand leading-none font-semibold',
          size === 'sm' ? 'text-h6' : 'text-[1.625rem]',
          tone === 'light' ? 'text-white' : 'text-fg-default',
        )}
      >
        cirvo
      </span>
    </span>
  )
}
