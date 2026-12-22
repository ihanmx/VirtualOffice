import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

export interface FeatureSplitProps {
  title: string
  subtitle: string
  points?: string[]
  /** Extra content under the text (e.g. a button). */
  action?: ReactNode
  /** The product card shown on the other side. */
  visual: ReactNode
  /** Panel gradient behind the visual. */
  panel: 'lavender' | 'sky' | 'violet'
  /** Puts the visual first (left) on large screens. */
  reverse?: boolean
  /** Extra classes for the white card (e.g. a stronger border). */
  cardClassName?: string
  className?: string
}

const panels = {
  lavender: 'bg-web-panel-lavender',
  sky: 'bg-web-panel-sky',
  violet: 'bg-web-panel-violet',
}

/** Text + checklist on one side, product card on a soft gradient panel on the other. */
export function FeatureSplit({
  title,
  subtitle,
  points,
  action,
  visual,
  panel,
  reverse = false,
  cardClassName,
  className,
}: FeatureSplitProps) {
  return (
    <section className={cn('bg-surface py-14 sm:py-20 lg:py-24', className)}>
      <div className="web-container grid items-center gap-8 sm:gap-12 lg:grid-cols-2 lg:gap-18">
        <div className={cn('min-w-0 max-lg:text-center', reverse && 'lg:order-2')}>
          <h2 className="max-w-135 text-h5 font-bold text-fg-default max-lg:mx-auto sm:text-h4">
            {title}
          </h2>
          <p className="mt-4 max-w-135 text-body-1 text-fg-slate max-lg:mx-auto">{subtitle}</p>
          {points && (
            <ul className="mt-5 flex max-w-112 flex-col gap-3 text-start max-lg:mx-auto">
              {points.map((point) => (
                <li key={point} className="flex gap-3 text-body-2 text-fg-default">
                  <span className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-4 bg-info text-white">
                    <Check aria-hidden="true" strokeWidth={3} className="size-3" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          )}
          {action && <div className="mt-6 max-sm:grid sm:mt-5">{action}</div>}
        </div>

        <div className={cn('min-w-0 rounded-24 p-3 sm:p-12 lg:p-6 xl:p-12', panels[panel])}>
          <div
            className={cn(
              'rounded-16 border border-line-soft bg-surface p-3 shadow-lg sm:p-5',
              cardClassName,
            )}
          >
            {visual}
          </div>
        </div>
      </div>
    </section>
  )
}
