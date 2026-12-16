import { cn } from '@/shared/utils/cn'

export interface LiveToastProps {
  title: string
  body: string
  /** Dot colour: green for attendance events, blue for recordings. */
  tone: 'success' | 'info'
  className?: string
}

/** Small white notification floating over the office illustration. */
export function LiveToast({ title, body, tone, className }: LiveToastProps) {
  return (
    <div
      className={cn(
        'absolute flex items-center gap-3 rounded-12 bg-surface px-4 py-3 shadow-lg',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'size-2 shrink-0 rounded-full',
          tone === 'success' ? 'bg-success' : 'bg-brand-to',
        )}
      />
      <span className="flex flex-col gap-0.5">
        <span className="font-brand text-label-2 font-semibold text-fg-navy">{title}</span>
        <span className="text-body-4 text-fg-slate">{body}</span>
      </span>
    </div>
  )
}
