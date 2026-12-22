import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Logo, Skeleton } from '@/shared/components/atoms'
import { BrandPanel } from '../BrandPanel'

export interface AuthLayoutProps {
  children: ReactNode
}

/**
 * Split auth layout — source: docs/ui/00-auth.
 * ≥ lg: brand panel (4/9 width, sticky full height) + form column.
 * < lg: panel hidden, compact logo above the form, full-width form.
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  const { t } = useTranslation()
  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[4fr_5fr]">
      <BrandPanel
        quote={t('auth.testimonial.quote')}
        author={t('auth.testimonial.author')}
        className="sticky top-0 hidden h-dvh lg:flex"
      />

      <main className="flex min-h-dvh flex-col px-6 py-8 sm:px-12 lg:px-20 lg:py-12 xl:ps-23">
        <Logo className="mb-8 sm:mb-10 lg:hidden" />
        <div className="flex w-full max-w-157 flex-1 flex-col justify-center max-lg:mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}

/** The auth layout with a form-shaped skeleton, while the session is checked. */
export function AuthLayoutSkeleton() {
  const { t } = useTranslation()
  return (
    <AuthLayout>
      <div role="status" aria-busy="true" className="flex flex-col">
        <span className="sr-only">{t('auth.session.loading')}</span>
        <Skeleton className="h-10 w-40" />
        <Skeleton className="mt-6.5 h-4 w-80 max-w-full" />
        <Skeleton className="mt-10 h-4 w-28" />
        <Skeleton className="mt-2 h-12 w-full rounded-12" />
        <Skeleton className="mt-6 h-4 w-24" />
        <Skeleton className="mt-2 h-12 w-full rounded-12" />
        <Skeleton className="mt-14 h-12 w-full rounded-12" />
        <Skeleton className="mt-14 h-12 w-full rounded-12" />
      </div>
    </AuthLayout>
  )
}
