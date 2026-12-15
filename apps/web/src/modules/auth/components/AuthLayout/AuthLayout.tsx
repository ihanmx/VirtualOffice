import type { ReactNode } from 'react'
import { Logo } from '@/shared/components/atoms'
import { BrandPanel } from '../BrandPanel'

export interface AuthLayoutProps {
  children: ReactNode
  quote: string
  author: string
}

/**
 * Split auth layout — source: docs/ui/00-auth.
 * ≥ lg: brand panel (4/9 width, sticky full height) + form column.
 * < lg: panel hidden, compact logo above the form, full-width form.
 */
export function AuthLayout({ children, quote, author }: AuthLayoutProps) {
  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[4fr_5fr]">
      <BrandPanel quote={quote} author={author} className="sticky top-0 hidden h-dvh lg:flex" />

      <main className="flex min-h-dvh flex-col px-6 py-8 sm:px-12 lg:px-20 lg:py-12 xl:ps-23">
        <Logo className="mb-10 lg:hidden" />
        <div className="flex w-full max-w-157 flex-1 flex-col justify-center max-lg:mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
