import { Tooltip as RadixTooltip } from 'radix-ui'
import type { ReactElement, ReactNode } from 'react'

export interface TooltipProps {
  content: ReactNode
  /** The element that shows the tooltip on hover/focus (must accept a ref). */
  children: ReactElement
  side?: 'top' | 'bottom' | 'left' | 'right'
}

/** Small label on hover/focus (Radix Tooltip). The provider is set once in AppProviders. */
export function Tooltip({ content, children, side = 'top' }: TooltipProps) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          sideOffset={6}
          className="z-50 rounded-8 bg-brand-night px-2.5 py-1.5 text-body-4 text-fg-inverse shadow-md"
        >
          {content}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  )
}
