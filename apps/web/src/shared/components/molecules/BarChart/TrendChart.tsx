import { useId } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CHART_TOOLTIP_STYLE } from './chart.config'

export interface TrendChartProps {
  data: Record<string, string | number>[]
  /** Data key of the value line. */
  valueKey: string
  /** Data key used for the X axis labels. */
  xKey: string
  /** Tooltip label of the value. */
  label: string
  /** Y axis domain, e.g. [60, 100] for percentages. */
  domain?: [number, number]
  /** Appended to tooltip values, e.g. "%". */
  unit?: string
  height?: number
  showXAxis?: boolean
  className?: string
}

/** Area line chart (Recharts): brand gradient line over a soft fill. */
export function TrendChart({
  data,
  valueKey,
  xKey,
  label,
  domain,
  unit = '',
  height = 220,
  showXAxis = false,
  className,
}: TrendChartProps) {
  const id = useId().replaceAll(':', '')

  return (
    <div className={className} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
          <defs>
            <linearGradient id={`line-${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--vo-brand-gradient-to)" />
              <stop offset="100%" stopColor="var(--vo-brand-gradient-from)" />
            </linearGradient>
            <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--vo-info-subtle)" stopOpacity={0.9} />
              <stop offset="100%" stopColor="var(--vo-secondary-200)" stopOpacity={0.9} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--vo-border-subtle)" />
          <XAxis dataKey={xKey} hide={!showXAxis} tickLine={false} axisLine={false} />
          <YAxis hide domain={domain ?? ['auto', 'auto']} />
          <Tooltip
            contentStyle={CHART_TOOLTIP_STYLE}
            formatter={(value) => [`${value}${unit}`, label]}
          />
          <Area
            type="linear"
            dataKey={valueKey}
            name={label}
            stroke={`url(#line-${id})`}
            strokeWidth={2}
            fill={`url(#fill-${id})`}
            dot={false}
            activeDot={{ r: 4 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
