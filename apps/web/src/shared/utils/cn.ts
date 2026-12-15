import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * tailwind-merge must know the design-system scales (styles/tokens/theme.css); otherwise it reads
 * `text-body-2` as a colour and drops it next to `text-fg-default` (or the other way round).
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'title-1',
        'title-2',
        'title-3',
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'h6',
        'body-1',
        'body-2',
        'body-3',
        'body-4',
        'label-1',
        'label-2',
        'label-3',
        'caption-1',
        'caption-2',
      ],
      font: ['brand'],
      radius: ['0', '2', '4', '8', '12', '16', '24'],
      shadow: ['glow-sm', 'glow-md'],
    },
  },
})

/** Merge conditional class names and resolve Tailwind conflicts. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
