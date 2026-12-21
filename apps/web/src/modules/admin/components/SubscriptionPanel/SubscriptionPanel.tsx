import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Input, Select } from '@/shared/components/atoms'
import { FormField, Panel } from '@/shared/components/molecules'
import type { BillingDto } from '../../api/billing.api'

/** Paid plans that checkout accepts (the free plan is what's left after a cancellation). */
const PAID = ['academy', 'institution']

export interface SubscriptionPanelProps {
  billing: BillingDto
  onCheckout: (body: { plan: string; interval: 'month' | 'year'; seats: number }) => void
  onCancel: () => void
  onResume: () => void
  busy: boolean
}

/** Change plan, seats or billing period (provider checkout); stop or restart renewal. */
export function SubscriptionPanel({
  billing,
  onCheckout,
  onCancel,
  onResume,
  busy,
}: SubscriptionPanelProps) {
  const { t, i18n } = useTranslation()
  const sub = billing.subscription
  const plans = billing.plans.filter((plan) => PAID.includes(plan.key))
  const [plan, setPlan] = useState(PAID.includes(sub.plan) ? sub.plan : (plans[0]?.key ?? ''))
  const [interval, setInterval] = useState<'month' | 'year'>(sub.interval ?? 'month')
  const [seats, setSeats] = useState(String(sub.seats ?? billing.usage.seats.used ?? 1))
  const seatCount = Number(seats)
  const paid = sub.status === 'active' || sub.status === 'past_due'
  const periodEnd = sub.current_period_end
    ? new Date(sub.current_period_end).toLocaleDateString(i18n.language)
    : ''

  return (
    <Panel
      title={<span className="text-body-1">{t('admin.billing.subscription.title')}</span>}
      className="border-line-strong"
    >
      <form
        className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_8rem_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          if (plan && seatCount >= 1) onCheckout({ plan, interval, seats: seatCount })
        }}
      >
        <FormField id="sub-plan" label={t('admin.billing.subscription.plan')}>
          <Select
            id="sub-plan"
            value={plan}
            onValueChange={setPlan}
            options={plans.map((item) => ({ value: item.key, label: item.name }))}
          />
        </FormField>
        <FormField id="sub-interval" label={t('admin.billing.subscription.interval')}>
          <Select
            id="sub-interval"
            value={interval}
            onValueChange={(value) => setInterval(value as 'month' | 'year')}
            options={[
              { value: 'month', label: t('admin.billing.subscription.month') },
              { value: 'year', label: t('admin.billing.subscription.year') },
            ]}
          />
        </FormField>
        <FormField id="sub-seats" label={t('admin.billing.subscription.seats')}>
          <Input
            id="sub-seats"
            type="number"
            min={1}
            value={seats}
            onChange={(event) => setSeats(event.target.value)}
          />
        </FormField>
        <Button
          type="submit"
          size="md"
          className="px-4"
          loading={busy}
          disabled={!plan || seatCount < 1}
        >
          {t('admin.billing.subscription.checkout')}
        </Button>
      </form>

      {paid && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line-subtle pt-4">
          <p className="text-body-3 text-fg-muted">
            {sub.cancel_at_period_end
              ? t('admin.billing.subscription.ends', { date: periodEnd })
              : t('admin.billing.subscription.renews', { date: periodEnd })}
          </p>
          {sub.cancel_at_period_end ? (
            <Button size="md" className="px-4" loading={busy} onClick={onResume}>
              {t('admin.billing.subscription.resume')}
            </Button>
          ) : (
            <Button
              variant="neutral"
              size="md"
              className="border-line-strong px-4"
              loading={busy}
              onClick={onCancel}
            >
              {t('admin.billing.subscription.cancel')}
            </Button>
          )}
        </div>
      )}
    </Panel>
  )
}
