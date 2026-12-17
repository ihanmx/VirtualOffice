/** MOCK DATA — UI stage only (docs/ui/02-admin-dashboard/Plan & Billing.png). TODO(api): GET /billing. */
import type { CurrentPlan, Invoice, UsageMeter } from '../types/admin.types'

export const usage: UsageMeter[] = [
  { key: 'seats', used: 46, limit: 60 },
  { key: 'spaces', used: 2, limit: 5 },
  { key: 'storage', used: 38, limit: 100, unit: 'GB' },
  { key: 'guestMinutes', used: 1240, limit: 5000 },
]

export const currentPlan: CurrentPlan = {
  name: 'Academy',
  trial: true,
  trialDaysLeft: 9,
  pricePerSeat: 8,
  currency: 'USD',
}

const invoice = (month: string, amount: number, status: Invoice['status']): Invoice => ({
  id: month,
  month,
  fromPlan: 'Starter',
  toPlan: 'Academy',
  amount,
  currency: 'USD',
  status,
})

export const invoices: Invoice[] = [
  invoice('2026-11', 0, 'trial'),
  invoice('2026-10', 120, 'paid'),
  invoice('2026-09', 120, 'paid'),
  invoice('2026-08', 96, 'paid'),
]
