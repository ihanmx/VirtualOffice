import { cn } from '@/shared/utils/cn'

export interface SectionHeadingProps {
  title: string
  subtitle?: string
  /** `dark` = white text for navy sections. */
  tone?: 'light' | 'dark'
  className?: string
}

/** Centred section title + optional subtitle used across the website pages. */
export function SectionHeading({
  title,
  subtitle,
  tone = 'light',
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('mx-auto max-w-190 text-center', className)}>
      <h2
        className={cn(
          'text-h5 font-bold sm:text-h4',
          tone === 'dark' ? 'text-fg-inverse' : 'text-fg-default',
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn('mt-3 text-body-1', tone === 'dark' ? 'text-fg-inverse' : 'text-fg-slate')}
        >
          {subtitle}
        </p>
      )}
    </div>
  )
}
