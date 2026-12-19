import { lazy, Suspense } from 'react'
import type { OfficeWorldProps } from './OfficeWorld'

/** PixiJS is large: download the canvas only when someone opens the office. */
const OfficeWorld = lazy(() =>
  import('./OfficeWorld').then((module) => ({ default: module.OfficeWorld })),
)

export function LazyOfficeWorld(props: OfficeWorldProps) {
  return (
    <Suspense fallback={null}>
      <OfficeWorld {...props} />
    </Suspense>
  )
}
