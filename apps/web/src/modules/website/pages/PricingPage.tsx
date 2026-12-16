import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/utils/cn'
import { CompareTable } from '../components/CompareTable'
import { PageIntro } from '../components/PageIntro'
import { PlanCards, type Billing } from '../components/PlanCards'

/** Pricing page — source: docs/ui/01-web/Pricing.png. Only the intro text slides up. */
export function PricingPage() {
  const { t } = useTranslation()
  const [billing, setBilling] = useState<Billing>('monthly')

  const options: { value: Billing; label: string }[] = [
    { value: 'monthly', label: t('pricing.monthly') },
    { value: 'yearly', label: t('pricing.yearly') },
  ]

  return (
    <>
      <PageIntro title={t('pricing.title')} subtitle={t('pricing.subtitle')}>
        <div
          role="radiogroup"
          aria-label={t('pricing.billingLabel')}
          className="mt-10 flex gap-2 rounded-12 bg-surface p-4"
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={billing === option.value}
              onClick={() => setBilling(option.value)}
              className={cn(
                'cursor-pointer rounded-8 px-4 py-2 font-brand text-h6 transition-colors',
                billing === option.value
                  ? 'bg-brand-gradient text-fg-inverse'
                  : 'text-fg-slate hover:text-fg-default',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="mt-8 w-full">
          <PlanCards billing={billing} />
        </div>
      </PageIntro>
      <CompareTable />
    </>
  )
}
