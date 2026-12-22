/**
 * Shared field styling (Input, Select, PhoneInput) — measured on docs/ui/00-auth:
 * 48px high, 12px radius, gray-400 border, white fill, 16px inline padding, 14px dark text.
 * Placeholders are dark too, as drawn in the design.
 */
export const fieldBaseClass = [
  'h-12 w-full min-w-0 rounded-12 border border-line-strong bg-surface px-4',
  'text-body-3 text-fg-default max-sm:text-body-2 transition-[border-color,box-shadow] duration-150',
  'placeholder:text-fg-default',
  'focus:border-line-focused focus:ring-1 focus:ring-line-focused focus:outline-none',
  'aria-invalid:border-error aria-invalid:ring-1 aria-invalid:ring-error',
  'disabled:cursor-not-allowed disabled:border-line-disabled disabled:bg-surface-elevated disabled:text-fg-disabled',
].join(' ')
