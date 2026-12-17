import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button, buttonVariants } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'
import { formatMoney } from '@/shared/utils/money'
import type { CurrentPlan } from '../../types/admin.types'

export interface CurrentPlanCardProps {
  plan: CurrentPlan
  onAddPayment: () => void
}

/** Dark card: current plan, trial days left and price after the trial. */
export function CurrentPlanCard({ plan, onAddPayment }: CurrentPlanCardProps) {
  const { t, i18n } = useTranslation()
  const price = formatMoney(plan.pricePerSeat, plan.currency, i18n.language, {
    trailingZeroDisplay: 'stripIfInteger',
  })

  return (
    <section className="rounded-24 bg-brand-gradient-night p-6 text-fg-inverse">
      <p className="text-body-3">{t('admin.billing.currentPlan')}</p>
      <h3 className="mt-3 text-h5 font-bold">
        {plan.trial ? t('admin.billing.trialName', { name: plan.name }) : plan.name}
      </h3>
      <p className="mt-4 text-body-3">
        {plan.trial
          ? t('admin.billing.trialLeft', { count: plan.trialDaysLeft, price })
          : t('admin.billing.perSeat', { price })}
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button size="md" className="px-4 text-body-1" onClick={onAddPayment}>
          {t('admin.billing.addPayment')}
        </Button>
        <Link
          to={paths.web.pricing}
          className={cn(
            buttonVariants({ variant: 'neutral', size: 'md' }),
            'border-fg-inverse/40 bg-transparent px-4 text-body-1 text-fg-inverse/80 hover:bg-fg-inverse/10',
          )}
        >
          {t('admin.billing.comparePlans')}
        </Link>
      </div>
    </section>
  )
}
