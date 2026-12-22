import { useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query'
import i18n from 'i18next'
import { useMemo } from 'react'
import { platformKeys } from '../api/platform.api'
import { plansApi, type PlanBody, type PlanList, type PlatformPlan } from '../api/plans.api'
import { KNOWN_FEATURES, planName } from '../utils/plans'

const CREATE_PLAN = ['platform', 'plans', 'create'] as const
const CHANGE_PLAN = ['platform', 'plans', 'change'] as const

type CreatePlan = PlanBody & { key: string }
type ChangePlan = { key: string; body: Partial<PlanBody> }

/**
 * Every plan, and plan changes. Plans being created / saved are returned as they will be, marked
 * `pending`, until the server answers; the answer is written into the list (no second download).
 */
export function usePlans() {
  const queryClient = useQueryClient()
  const list = useQuery({ queryKey: platformKeys.plans, queryFn: plansApi.list })

  const store = (plan: PlatformPlan) =>
    queryClient.setQueryData<PlanList>(
      platformKeys.plans,
      (old) => old && { ...old, plans: [...old.plans.filter(({ key }) => key !== plan.key), plan] },
    )
  const onError = () => void queryClient.invalidateQueries({ queryKey: platformKeys.plans })
  const success = (key: string) => (plan: unknown) =>
    i18n.t(key, { name: planName(plan as PlatformPlan, i18n.language) })

  const create = useMutation({
    mutationKey: CREATE_PLAN,
    mutationFn: plansApi.create,
    onSuccess: store,
    onError,
    // The see-through card shows the progress.
    meta: { pending: false, success: success('feedback.platform.planCreated') },
  })
  const change = useMutation({
    mutationKey: CHANGE_PLAN,
    mutationFn: ({ key, body }: ChangePlan) => plansApi.change(key, body),
    onSuccess: store,
    onError,
    meta: { pending: false, success: success('feedback.platform.planSaved') },
  })

  const creating = useMutationState({
    filters: { mutationKey: CREATE_PLAN, status: 'pending' },
    select: ({ state }) => state.variables as CreatePlan,
  })
  const saving = useMutationState({
    filters: { mutationKey: CHANGE_PLAN, status: 'pending' },
    select: ({ state }) => state.variables as ChangePlan,
  })

  const { plans = [], currency = 'USD', features = [] } = list.data ?? {}
  const cards = useMemo(
    () =>
      [
        ...plans.map((plan) => {
          const body = saving.find(({ key }) => key === plan.key)?.body
          return body
            ? { plan: { ...plan, ...body }, pending: 'saving' as const }
            : { plan, pending: undefined }
        }),
        ...creating.map((plan) => ({ plan, pending: 'creating' as const })),
      ].toSorted((a, b) => a.plan.sort - b.plan.sort),
    [plans, creating, saving],
  )

  return {
    list,
    plans,
    /** What to draw, in the pricing page's order. */
    cards,
    currency,
    features: [
      ...new Set([...KNOWN_FEATURES, ...features, ...plans.flatMap((plan) => plan.features ?? [])]),
    ],
    create,
    change,
  }
}
