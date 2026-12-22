import type { ReactNode } from 'react'
import { buttonVariants } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'

/** Opens a recording in Google Drive (new tab), looking like a neutral button. */
export function DriveLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        buttonVariants({ variant: 'neutral', size: 'md' }),
        'border-line-strong px-4 text-fg-slate',
      )}
    >
      {children}
    </a>
  )
}
