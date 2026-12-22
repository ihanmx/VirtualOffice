import { Check, Pencil } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { IconButton } from '@/shared/components/atoms'
import {
  PendingCard,
  StatusBadge,
  SwitchRow,
  type PendingState,
} from '@/shared/components/molecules'
import { formatMoney } from '@/shared/utils/money'
import { PLAN_LIMITS, type PlatformPlan } from '../../api/plans.api'
import { humanize } from '../../utils/labels'
import { planName } from '../../utils/plans'
import { DetailRow } from '../Detail'

export interface PlanCardProps {
  plan: PlatformPlan
  currency: string
  pending?: PendingState
  onEdit: () => void
  onSetActive: (active: boolean) => void
}

/** One plan: price, limits, features, and whether it is on sale. */
export function PlanCard({ plan, currency, pending, onEdit, onSetActive }: PlanCardProps) {
  const { t, i18n } = useTranslation()
  const number = new Intl.NumberFormat(i18n.language)
  const name = planName(plan, i18n.language)
  const badge = plan.content[i18n.language.slice(0, 2)]?.badge

  return (
    <PendingCard pending={pending} className="h-full">
      <div className="flex h-full flex-col gap-5 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-h6 font-bold break-words text-fg-default">{name}</h3>
            <p className="mt-1 text-body-4 text-fg-slate" dir="ltr">
              {plan.key}
            </p>
          </div>
          {!pending && (
            <IconButton aria-label={t('platform.plans.edit', { name })} onClick={onEdit}>
              <Pencil aria-hidden="true" />
            </IconButton>
          )}
        </div>
        {badge && (
          <StatusBadge tone="info" className="self-start">
            {badge}
          </StatusBadge>
        )}
        <p className="text-body-3 text-fg-slate">
          <span className="text-h5 font-bold text-fg-default">
            {formatMoney(plan.price / 100, currency, i18n.language, {
              trailingZeroDisplay: 'stripIfInteger',
            })}
          </span>{' '}
          {t('platform.plans.perSeat')}
        </p>
        <dl>
          {PLAN_LIMITS.map((key) => {
            const limit = plan[key]
            return (
              <DetailRow key={key} label={t(`platform.plans.limits.${key}`)}>
                {limit == null ? t('platform.plans.unlimited') : number.format(limit)}
              </DetailRow>
            )
          })}
        </dl>
        {!!plan.features?.length && (
          <ul className="flex flex-col gap-2">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2 text-body-3 text-fg-default">
                <Check aria-hidden="true" className="size-4 shrink-0 text-fg-success" />
                {t(`platform.plans.features.${feature}`, { defaultValue: humanize(feature) })}
              </li>
            ))}
          </ul>
        )}
        <ul className="mt-auto border-t border-line-subtle">
          <SwitchRow
            id={`plan-active-${plan.key}`}
            label={t('platform.plans.active')}
            description={t(plan.active ? 'platform.plans.onSale' : 'platform.plans.offSale')}
            checked={plan.active}
            onCheckedChange={onSetActive}
            disabled={!!pending}
            className="border-b-0 pt-4 pb-0"
          />
        </ul>
      </div>
    </PendingCard>
  )
}
