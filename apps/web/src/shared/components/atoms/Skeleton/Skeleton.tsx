import { cn } from '@/shared/utils/cn'

/** A grey pulsing placeholder in the shape of content that is still loading. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('animate-pulse rounded-8 bg-action-ghost', className)} />
  )
}
