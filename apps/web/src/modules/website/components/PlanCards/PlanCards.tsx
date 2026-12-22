import { useQuery } from '@tanstack/react-query'
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { buttonVariants } from '@/shared/components/atoms'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { cn } from '@/shared/utils/cn'
import { formatMoney } from '@/shared/utils/money'
import { fetchPlans } from '../../api/website.api'
import { useApiLocale } from '../../hooks/useApiLocale'

export type Billing = 'monthly' | 'yearly'

interface Plan {
  name: string
  description: string
  price: string
  yearlyPrice: string
  cta: string
  /** Where the button goes (sign-up, or contact for sales). */
  to?: string
  features: string[]
}

/** The backend's plans in this language; the built-in texts while they load (or if they fail). */
function usePlans(): Plan[] {
  const { i18n } = useTranslation()
  const fallback = useTranslatedList<Plan>('home.pricing.plans')
  const locale = useApiLocale()
  const query = useQuery({
    queryKey: ['plans', locale],
    queryFn: () => fetchPlans(locale),
    staleTime: 60 * 60_000,
  })
  if (!query.data) return fallback
  const money = (cents: number) =>
    formatMoney(cents / 100, query.data.currency, i18n.language, {
      trailingZeroDisplay: 'stripIfInteger',
    })
  return query.data.plans.map((plan) => ({
    name: plan.name,
    description: plan.blurb,
    price: money(plan.price_per_seat.month),
    // Yearly: the per-month price of the yearly total.
    yearlyPrice: money(plan.price_per_seat.year / 12),
    cta: plan.cta.label,
    to: plan.cta.to === '/contact' ? paths.web.contact : paths.auth.registerCompany,
    features: plan.highlights,
  }))
}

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
