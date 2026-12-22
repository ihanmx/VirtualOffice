import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import logo3d from '@/assets/brand/logo-3d.png'
import { paths } from '@/app/router/paths'
import { buttonVariants } from '@/shared/components/atoms'

export interface CtaSectionProps {
  title?: string
  subtitle?: string
  /** The buttons (default: start free / see pricing). */
  actions?: ReactNode
}

/** Closing call to action: navy banner with purple glow and the 3D logo. */
export function CtaSection({ title, subtitle, actions }: CtaSectionProps) {
  const { t } = useTranslation()

  return (
    <section className="web-container bg-surface py-14 sm:py-20">
      <div className="relative flex items-center justify-between gap-10 overflow-hidden rounded-[32px] bg-brand-night px-6 py-10 max-lg:justify-center sm:px-14 sm:py-14">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute start-1/3 top-1/2 h-60 w-3/5 -translate-y-1/4 rounded-full bg-brand-night-glow blur-3xl"
        />
        <div className="relative max-w-140 max-lg:text-center">
          <h2 className="text-h5 font-bold text-fg-inverse sm:text-h4">
            {title ?? t('home.cta.title')}
          </h2>
          <p className="mt-4 text-body-1 text-fg-slate sm:mt-6">
            {subtitle ?? t('home.cta.subtitle')}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:mt-6 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
            {actions ?? (
              <>
                <Link
                  to={paths.auth.registerCompany}
                  className={buttonVariants({ className: 'px-4' })}
                >
                  {t('home.cta.primary')}
                </Link>
                <Link
                  to={paths.web.pricing}
                  className={buttonVariants({
                    variant: 'neutral',
                    className: 'border-fg-inverse px-6 text-fg-inverse hover:text-fg-default',
                  })}
                >
                  {t('home.cta.secondary')}
                </Link>
              </>
            )}
          </div>
        </div>
        <img
          src={logo3d}
          alt=""
          aria-hidden="true"
          className="relative me-4 hidden w-64 shrink-0 lg:block"
        />
      </div>
    </section>
  )
}
