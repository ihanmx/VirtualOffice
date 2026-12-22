import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { paths } from '@/app/router/paths'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { formatMoney } from '@/shared/utils/money'
import { fetchPlans } from '../api/website.api'
import { useApiLocale } from './useApiLocale'

export interface Plan {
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
export function usePlans(): Plan[] {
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
