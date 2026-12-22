import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/atoms'
import { AsyncContent, EmptyPanel, PageHeader } from '@/shared/components/molecules'
import { PlanCard } from '../components/PlanCard'
import { PlanDialog } from '../components/PlanDialog'
import { usePlans } from '../hooks/usePlans'
import type { PlanForm } from '../schema/plan.schema'
import { newPlanForm, toPlanBody, toPlanForm } from '../utils/plans'

/** The open dialog: a new plan (no `planKey`) or an existing one, with the values to show. */
interface Editing {
  planKey?: string
  values: PlanForm
  failure?: Error
}

/** Platform admin → the plans companies can buy, as shown on the website's pricing page. */
export function PlansPage() {
  const { t } = useTranslation()
  const { list, plans, cards, currency, features, create, change } = usePlans()
  const [editing, setEditing] = useState<Editing | null>(null)

  const onSave = (values: PlanForm) => {
    const planKey = editing?.planKey
    setEditing(null)
    // Open the dialog again with what was typed, unless another one was opened meanwhile.
    const onError = (failure: Error) =>
      setEditing((current) => current ?? { planKey, values, failure })
    if (!planKey) {
      create.mutate({ key: values.key, ...toPlanBody(values) }, { onError })
      return
    }
    const old = plans.find((plan) => plan.key === planKey)?.content
    change.mutate({ key: planKey, body: toPlanBody(values, old) }, { onError })
  }

  const newPlanButton = (
    <Button
      size="md"
      className="px-4"
      disabled={!list.data}
      onClick={() => setEditing({ values: newPlanForm(plans) })}
    >
      <Plus aria-hidden="true" />
      {t('platform.plans.new')}
    </Button>
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('platform.nav.plans')}
        subtitle={t('platform.plans.subtitle')}
        actions={cards.length > 0 && newPlanButton}
      />
      <AsyncContent
        isPending={list.isPending}
        isError={list.isError && !list.data}
        onRetry={() => void list.refetch()}
        loadingLabel={t('platform.plans.loading')}
        skeleton="cards"
        errorMessage={list.error?.message ?? t('platform.plans.loadFailed')}
      >
        {cards.length ? (
          <ul
            aria-label={t('platform.nav.plans')}
            className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
          >
            {cards.map(({ plan, pending }) => (
              <li key={plan.key}>
                <PlanCard
                  plan={plan}
                  currency={currency}
                  pending={pending}
                  onEdit={() => setEditing({ planKey: plan.key, values: toPlanForm(plan) })}
                  onSetActive={(active) => change.mutate({ key: plan.key, body: { active } })}
                />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyPanel action={newPlanButton}>{t('platform.plans.empty')}</EmptyPanel>
        )}
      </AsyncContent>

      {editing && (
        <PlanDialog
          mode={editing.planKey ? 'edit' : 'create'}
          initial={editing.values}
          failure={editing.failure}
          currency={currency}
          features={features}
          takenKeys={plans.map((plan) => plan.key)}
          onClose={() => setEditing(null)}
          onSave={onSave}
        />
      )}
    </div>
  )
}
