import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { buttonVariants } from '@/shared/components/atoms'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { cn } from '@/shared/utils/cn'
import { SectionHeading } from '../SectionHeading'

interface Plan {
  name: string
  description: string
  price: string
  cta: string
  features: string[]
}

/** Index of the highlighted (dark) plan. */
const FEATURED = 1

/** "Priced per seat" — 3 plans, the middle one highlighted. */
export function PricingSection() {
  const { t } = useTranslation()
  const plans = useTranslatedList<Plan>('home.pricing.plans')

  return (
    <section className="bg-background py-20 lg:py-24">
      <div className="mx-auto max-w-320 px-6 xl:px-0">
        <SectionHeading title={t('home.pricing.title')} subtitle={t('home.pricing.subtitle')} />
        <ul className="mt-10 grid gap-6 lg:grid-cols-3">
          {plans.map((plan, index) => {
            const featured = index === FEATURED
            return (
              <li
                key={plan.name}
                className={cn(
                  'flex min-h-135 flex-col rounded-24 p-7',
                  featured ? 'bg-brand-night shadow-xl' : 'border border-line-soft bg-surface',
                )}
              >
                <div className="h-7">
                  {featured && (
                    <span className="inline-block rounded-full bg-action-primary px-3 py-1 text-body-3 text-white">
                      {t('home.pricing.popular')}
                    </span>
                  )}
                </div>
                <h3
                  className={cn(
                    'mt-3 text-body-1',
                    featured ? 'text-fg-inverse' : 'text-fg-default',
                  )}
                >
                  {plan.name}
                </h3>
                <p
                  className={cn('mt-3 text-body-3', featured ? 'text-fg-inverse' : 'text-fg-slate')}
                >
                  {plan.description}
                </p>
                <p className="mt-10 flex items-baseline gap-2.5">
                  <span
                    className={cn(
                      'text-h2 font-semibold',
                      featured ? 'text-fg-inverse' : 'text-fg-default',
                    )}
                  >
                    {plan.price}
                  </span>
                  <span
                    className={cn('text-body-3', featured ? 'text-fg-inverse' : 'text-fg-slate')}
                  >
                    {t('home.pricing.perSeat')}
                  </span>
                </p>
                <ul className="mt-8 flex flex-col gap-3">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className={cn(
                        'flex items-center gap-2.5 text-body-2',
                        featured ? 'text-fg-inverse' : 'text-fg-default',
                      )}
                    >
                      <Check
                        aria-hidden="true"
                        className={cn(
                          'size-4 shrink-0',
                          featured ? 'text-white' : 'text-fg-primary',
                        )}
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  to={paths.auth.registerCompany}
                  className={buttonVariants({
                    variant: featured ? 'gradient' : 'neutral',
                    fullWidth: true,
                    className: cn('mt-auto', !featured && 'border-line-strong text-fg-slate'),
                  })}
                >
                  {plan.cta}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
