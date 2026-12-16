import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export interface ChartSeries {
  /** Data key in each row. */
  key: string
  label: string
  /** Any CSS colour, ideally a token: `var(--vo-brand-gradient-to)`. */
  color: string
}

export interface StackedBarChartProps {
  data: Record<string, string | number>[]
  series: ChartSeries[]
  /** Data key used for the X axis labels. */
  xKey: string
  height?: number
  showXAxis?: boolean
  /** Stack each bar to 100% (shares instead of counts). */
  percent?: boolean
  className?: string
}

/** Stacked bar chart (Recharts) styled with design tokens. First series sits at the bottom. */
export function StackedBarChart({
  data,
  series,
  xKey,
  height = 220,
  showXAxis = false,
  percent = false,
  className,
}: StackedBarChartProps) {
  return (
    <div className={className} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          barCategoryGap="22%"
          stackOffset={percent ? 'expand' : 'none'}
          margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
        >
          <CartesianGrid vertical={false} stroke="var(--vo-border-subtle)" />
          <XAxis dataKey={xKey} hide={!showXAxis} tickLine={false} axisLine={false} />
          <YAxis hide />
          <Tooltip
            cursor={{ fill: 'var(--vo-bg-subtle)' }}
            contentStyle={{
              borderRadius: 8,
              border: '1px solid var(--vo-border-subtle)',
              fontSize: 12,
            }}
          />
          {series.map((s, index) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              stackId="stack"
              fill={s.color}
              stroke="var(--vo-white)"
              strokeWidth={1}
              radius={index === series.length - 1 ? [2, 2, 0, 0] : 0}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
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
