import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CHART_TOOLTIP_STYLE, type ChartSeries } from './chart.config'

export interface BarChartProps {
  data: Record<string, string | number>[]
  series: ChartSeries[]
  /** Data key used for the X axis labels. */
  xKey: string
  /** `stacked` = series on top of each other; `grouped` = side by side. */
  layout?: 'stacked' | 'grouped'
  /** Stacked only: each bar fills 100% (shares instead of counts). */
  percent?: boolean
  height?: number
  showXAxis?: boolean
  className?: string
}

/** Bar chart (Recharts) styled with design tokens. Stacked: first series sits at the bottom. */
export function BarChart({
  data,
  series,
  xKey,
  layout = 'stacked',
  percent = false,
  height = 220,
  showXAxis = false,
  className,
}: BarChartProps) {
  const stacked = layout === 'stacked'

  return (
    <div className={className} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart
          data={data}
          barCategoryGap={stacked ? '22%' : '20%'}
          barGap={4}
          stackOffset={stacked && percent ? 'expand' : 'none'}
          margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
        >
          <CartesianGrid vertical={false} stroke="var(--vo-border-subtle)" />
          <XAxis dataKey={xKey} hide={!showXAxis} tickLine={false} axisLine={false} />
          <YAxis hide />
          <Tooltip cursor={{ fill: 'var(--vo-bg-subtle)' }} contentStyle={CHART_TOOLTIP_STYLE} />
          {series.map((s, index) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              stackId={stacked ? 'stack' : undefined}
              fill={s.color}
              stroke={stacked ? 'var(--vo-white)' : undefined}
              strokeWidth={stacked ? 1 : 0}
              radius={!stacked || index === series.length - 1 ? [2, 2, 0, 0] : 0}
              isAnimationActive={false}
            />
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Colour legend for a chart's series; place it wherever the design puts it (e.g. panel header). */
export function ChartLegend({ series }: { series: ChartSeries[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-6">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-2 text-body-3 text-fg-default">
          <span aria-hidden="true" className="size-3 rounded-2" style={{ background: s.color }} />
          {s.label}
        </li>
      ))}
    </ul>
  )
}
