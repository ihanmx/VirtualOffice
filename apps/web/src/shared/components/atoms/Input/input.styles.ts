/** Shared field styling (Input, Select, PhoneInput) — source: docs/ui/components/Components.png. */
export const fieldBaseClass = [
  'h-12 w-full min-w-0 rounded-8 border border-line-strong bg-surface px-4',
  'text-body-2 text-fg-default transition-[border-color,box-shadow] duration-150',
  'placeholder:text-fg-disabled',
  'focus:border-line-focused focus:ring-1 focus:ring-line-focused focus:outline-none',
  'aria-invalid:border-error aria-invalid:ring-1 aria-invalid:ring-error',
  'disabled:cursor-not-allowed disabled:border-line-disabled disabled:bg-surface-elevated disabled:text-fg-disabled',
].join(' ')
