import type { PlanBody, PlanWording, PlatformPlan } from '../api/plans.api'
import { PLAN_LIMITS } from '../api/plans.api'
import type { PlanForm, WordingForm } from '../schema/plan.schema'

export const PLAN_LANGUAGES = ['en', 'ar'] as const
export type PlanLanguage = (typeof PLAN_LANGUAGES)[number]

/** Features the plans use today; the API's own list and the plans' features are added to it. */
export const KNOWN_FEATURES = ['recordings', 'guest_links', 'retention', 'analytics', 'support']

const toWordingForm = (wording: PlanWording | undefined): WordingForm => ({
  name: wording?.name ?? '',
  blurb: wording?.blurb ?? '',
  badge: wording?.badge ?? '',
  highlights: (wording?.highlights ?? []).join('\n'),
  ctaLabel: wording?.cta?.label ?? '',
  ctaTo: wording?.cta?.to ?? '',
})

const limitText = (value: number | null | undefined) => (value == null ? '' : String(value))

export const toPlanForm = (plan: PlatformPlan): PlanForm => ({
  key: plan.key,
  price: String(plan.price / 100),
  seats: limitText(plan.seats),
  workspaces: limitText(plan.workspaces),
  rooms: limitText(plan.rooms),
  storage_gb: limitText(plan.storage_gb),
  guest_minutes: limitText(plan.guest_minutes),
  features: plan.features ?? [],
  sort: String(plan.sort),
  active: plan.active,
  en: toWordingForm(plan.content.en),
  ar: toWordingForm(plan.content.ar),
})

/** An empty form, placed after the existing plans. */
export const newPlanForm = (plans: PlatformPlan[]): PlanForm => {
  const wording = { name: '', blurb: '', badge: '', highlights: '', ctaTo: '/register' }
  return {
    key: '',
    price: '',
    seats: '',
    workspaces: '',
    rooms: '',
    storage_gb: '',
    guest_minutes: '',
    features: [],
    sort: String(Math.min(1000, Math.max(0, ...plans.map((plan) => plan.sort)) + 1)),
    active: true,
    en: { ...wording, ctaLabel: 'Start free' },
    ar: { ...wording, ctaLabel: 'ابدأ مجانًا' },
  }
}

/** Form → API body. `old` keeps languages and wording fields this form doesn't know. */
export function toPlanBody(form: PlanForm, old: PlatformPlan['content'] = {}): PlanBody {
  const toWording = (language: PlanLanguage): PlanWording => {
    const { name, blurb, badge, highlights, ctaLabel, ctaTo } = form[language]
    const lines = highlights.split('\n').map((line) => line.trim())
    return {
      ...old[language],
      name,
      blurb,
      badge,
      highlights: lines.filter(Boolean),
      cta: { ...old[language]?.cta, label: ctaLabel, to: ctaTo },
    }
  }
  const limits = Object.fromEntries(
    PLAN_LIMITS.map((key) => [key, form[key] === '' ? null : Number(form[key])]),
  ) as Pick<PlanBody, (typeof PLAN_LIMITS)[number]>
  return {
    ...limits,
    price: Math.round(Number(form.price) * 100),
    features: form.features,
    active: form.active,
    sort: Number(form.sort),
    content: { ...old, en: toWording('en'), ar: toWording('ar') },
  }
}

/** The plan's name in the reader's language, else any name it has, else its key. */
export const planName = (plan: PlatformPlan, language: string): string =>
  plan.content[language.slice(0, 2)]?.name || plan.content.en?.name || plan.key
