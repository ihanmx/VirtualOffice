import illustration from '@/assets/brand/auth-illustration.png'
import { cn } from '@/shared/utils/cn'
import { Logo } from '@/shared/components/atoms'

export interface BrandPanelProps {
  quote: string
  author: string
  className?: string
}

/**
 * Dark brand panel with illustration and testimonial — source: auth screens (left side).
 * The illustration is an interim crop from the design. TODO(design): replace with the 2x export.
 */
export function BrandPanel({ quote, author, className }: BrandPanelProps) {
  return (
    <aside className={cn('relative flex flex-col overflow-hidden bg-brand-panel p-10', className)}>
      <Logo tone="light" />

      <div className="flex flex-1 items-center justify-center py-6">
        <img
          src={illustration}
          alt=""
          aria-hidden="true"
          className="w-full max-w-160 [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_85%,transparent)] object-contain"
        />
      </div>

      <figure className="flex max-w-136 flex-col gap-6 ps-1.5 pb-10">
        <blockquote className="text-h6 font-semibold text-white">{quote}</blockquote>
        <figcaption className="text-body-2 text-fg-disabled">{author}</figcaption>
      </figure>
    </aside>
  )
}
