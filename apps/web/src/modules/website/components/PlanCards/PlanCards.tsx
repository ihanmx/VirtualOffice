import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { buttonVariants } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'
import { usePlans } from '../../hooks/usePlans'

export type Billing = 'monthly' | 'yearly'

/** Index of the highlighted (dark) plan. */
const FEATURED = 1

/** The 3 plan cards (Home + Pricing). Yearly shows the per-month price with 2 months free. */
export function PlanCards({ billing = 'monthly' }: { billing?: Billing }) {
  const { t } = useTranslation()
  const plans = usePlans()

  return (
    <ul className="grid gap-6 text-start lg:grid-cols-3">
      {plans.map((plan, index) => {
        const featured = index === FEATURED
        const onDark = featured ? 'text-fg-inverse' : 'text-fg-default'
        const muted = featured ? 'text-fg-inverse' : 'text-fg-slate'
        return (
          <li
            key={plan.name}
            className={cn(
              'flex flex-col rounded-24 p-6 sm:p-7 lg:min-h-135',
              featured ? 'bg-brand-night shadow-xl' : 'border border-line-soft bg-surface',
            )}
          >
            <div className={cn('h-7', !featured && 'max-lg:hidden')}>
              {featured && (
                <span className="inline-block rounded-full bg-action-primary px-3 py-1 text-body-3 text-white">
                  {t('home.pricing.popular')}
                </span>
              )}
            </div>
            <h3 className={cn('text-body-1 lg:mt-3', featured && 'mt-3', onDark)}>{plan.name}</h3>
            <p className={cn('mt-3 text-body-3', muted)}>{plan.description}</p>
            <p className="mt-6 flex items-baseline gap-2.5 lg:mt-10">
              <span className={cn('text-h2 font-semibold', onDark)}>
                {billing === 'yearly' ? plan.yearlyPrice : plan.price}
              </span>
              <span className={cn('text-body-3', muted)}>{t('home.pricing.perSeat')}</span>
            </p>
            <ul className="mt-6 flex flex-col gap-3 lg:mt-8">
              {plan.features.map((feature) => (
                <li key={feature} className={cn('flex items-center gap-2.5 text-body-2', onDark)}>
                  <Check
                    aria-hidden="true"
                    className={cn('size-4 shrink-0', featured ? 'text-white' : 'text-fg-primary')}
                  />
                  {feature}
                </li>
              ))}
            </ul>
            <Link
              to={plan.to ?? paths.auth.registerCompany}
              className={buttonVariants({
                variant: featured ? 'gradient' : 'neutral',
                fullWidth: true,
                className: cn('mt-8 lg:mt-auto', !featured && 'border-line-strong text-fg-slate'),
              })}
            >
              {plan.cta}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
