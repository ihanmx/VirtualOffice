import { Search } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/shared/utils/cn'

export interface SearchFieldProps extends Omit<ComponentProps<'input'>, 'type'> {
  'aria-label': string
  /** Keyboard hint shown on the right, e.g. "⌘K". */
  shortcut?: string
}

/** Compact search input with icon and optional shortcut hint (dashboard top bar). */
export function SearchField({ className, shortcut, ...props }: SearchFieldProps) {
  return (
    <label
      className={cn(
        'flex h-10 items-center gap-2 rounded-12 border border-line-strong bg-surface px-3 focus-within:border-line-focused focus-within:ring-1 focus-within:ring-line-focused',
        className,
      )}
    >
      <Search aria-hidden="true" className="size-5 shrink-0 text-fg-muted" />
      <input
        type="search"
        className="min-w-0 flex-1 bg-transparent text-body-3 text-fg-default placeholder:text-fg-muted focus:outline-none"
        {...props}
      />
      {shortcut && (
        <kbd className="rounded-4 border border-line-subtle px-1.5 font-sans text-body-4 text-fg-slate">
          {shortcut}
        </kbd>
      )}
    </label>
  )
}
