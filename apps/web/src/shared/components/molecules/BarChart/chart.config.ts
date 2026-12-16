import type { CSSProperties } from 'react'

export interface ChartSeries {
  /** Data key in each row. */
  key: string
  label: string
  /** Any CSS colour, ideally a token: `var(--vo-brand-gradient-to)`. */
  color: string
}

/** Shared Recharts tooltip look (all charts). */
export const CHART_TOOLTIP_STYLE: CSSProperties = {
  borderRadius: 8,
  border: '1px solid var(--vo-border-subtle)',
  fontSize: 12,
}
