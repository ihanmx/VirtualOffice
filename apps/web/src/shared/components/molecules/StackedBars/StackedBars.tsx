import { cn } from '@/shared/utils/cn'

export interface BarSeries {
  key: string
  label: string
  /** Colour class, e.g. `bg-brand-to`. */
  color: string
}

export interface StackedBarsProps {
  series: BarSeries[]
  /** One entry per bar: values in series order (any unit, stacked to 100%). */
  data: { label: string; values: number[] }[]
  /** Chart height class. */
  heightClassName?: string
  className?: string
}

/** Simple CSS stacked bar chart with gridlines. Bottom series first. */
export function StackedBars({
  series,
  data,
  heightClassName = 'h-50',
  className,
}: StackedBarsProps) {
  return (
    <div className={cn('relative', heightClassName, className)}>
      <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between">
        {[0, 1, 2, 3, 4].map((line) => (
          <span key={line} className="h-px bg-line-subtle" />
        ))}
      </div>
      <ul className="relative flex h-full items-end gap-[1.5%] px-[1%]">
        {data.map((bar) => {
          const total = bar.values.reduce((sum, value) => sum + value, 0) || 1
          const summary = series.map((s, i) => `${s.label} ${bar.values[i] ?? 0}`).join(', ')
          return (
            <li
              key={bar.label}
              aria-label={`${bar.label}: ${summary}`}
              className="flex h-full flex-1 flex-col-reverse gap-0.5"
            >
              {series.map((s, i) => (
                <span
                  key={s.key}
                  className={cn('w-full rounded-2', s.color)}
                  style={{ height: `${((bar.values[i] ?? 0) / total) * 100}%` }}
                />
              ))}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Colour legend for a chart. */
export function ChartLegend({ series }: { series: BarSeries[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-6">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-2 text-body-3 text-fg-default">
          <span aria-hidden="true" className={cn('size-3 rounded-2', s.color)} />
          {s.label}
        </li>
      ))}
    </ul>
  )
}
