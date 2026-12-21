import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { differenceInCalendarDays } from 'date-fns'
import { useMemo } from 'react'
import { useToday } from '@/shared/hooks/useToday'
import { billingApi, billingKeys, type BillingDto, type InvoiceDto } from '../api/billing.api'
import type { CurrentPlan, Invoice, InvoiceStatus, UsageMeter } from '../types/admin.types'

const GB = 1_000_000_000
const STATUSES: InvoiceStatus[] = ['trial', 'paid', 'due', 'failed']

const toUsage = ({ usage }: BillingDto): UsageMeter[] => [
  { key: 'seats', ...usage.seats },
  { key: 'spaces', ...usage.workspaces },
  {
    key: 'storage',
    used: Math.round((usage.storage_bytes.used / GB) * 10) / 10,
    limit: usage.storage_bytes.limit === null ? null : usage.storage_bytes.limit / GB,
    unit: 'GB',
  },
  { key: 'guestMinutes', ...usage.guest_minutes },
]

const toInvoice = (dto: InvoiceDto, planName: (key?: string | null) => string): Invoice => ({
  id: dto.id,
  month: (dto.period_start ?? dto.created_at ?? '').slice(0, 7),
  fromPlan: planName(dto.from_plan),
  toPlan: planName(dto.plan),
  amount: dto.amount / 100,
  currency: dto.currency,
  // Open / payable invoices show as due.
  status: STATUSES.includes(dto.status as InvoiceStatus)
    ? (dto.status as InvoiceStatus)
    : dto.payable
      ? 'due'
      : 'paid',
})

/** The organization's plan, usage this month, invoices, checkout and invoice PDFs. */
export function useBilling() {
  const queryClient = useQueryClient()
  const today = useToday()
  const summary = useQuery({ queryKey: billingKeys.summary(), queryFn: billingApi.get })
  const invoiceRows = useQuery({ queryKey: billingKeys.invoices(), queryFn: billingApi.invoices })

  const data = useMemo(() => {
    const dto = summary.data
    if (!dto) return null
    const { subscription: sub } = dto
    const plan: CurrentPlan = {
      name: sub.plan_name,
      trial: sub.status === 'trialing',
      trialDaysLeft: sub.trial_ends_at
        ? Math.max(0, differenceInCalendarDays(new Date(sub.trial_ends_at), today))
        : 0,
      pricePerSeat: sub.price_per_seat / 100,
      currency: dto.currency,
    }
    const planName = (key?: string | null) =>
      dto.plans.find((item) => item.key === key)?.name ?? key ?? '—'
    return {
      plan,
      usage: toUsage(dto),
      invoices: (invoiceRows.data ?? []).map((row) => toInvoice(row, planName)),
      paymentsEnabled: dto.payments_enabled,
    }
  }, [summary.data, invoiceRows.data, today])

  // The payment provider's page; it sends the admin back here.
  const goToCheckout = ({ checkout_url }: { checkout_url: string }) =>
    window.location.assign(checkout_url)

  /** "Add payment method": subscribe to the current plan with the current seats, monthly. */
  const addPayment = useMutation({
    mutationFn: () => {
      const sub = summary.data?.subscription
      return billingApi.checkout({
        plan: sub?.plan ?? 'academy',
        interval: sub?.interval ?? 'month',
        seats: Math.max(1, sub?.seats ?? summary.data?.usage.seats.used ?? 1),
      })
    },
    onSuccess: goToCheckout,
    meta: { pending: 'feedback.billing.openingCheckout', success: false },
  })

  const download = useMutation({
    mutationFn: async (invoice: Invoice) => {
      const blob = await billingApi.pdf(invoice.id)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `invoice-${invoice.month || invoice.id}.pdf`
      link.click()
      URL.revokeObjectURL(url)
    },
    meta: { pending: 'feedback.billing.preparingInvoice', success: 'feedback.billing.downloaded' },
  })

  /** Subscribe or change plan, seats or period (the provider's checkout page). */
  const changePlan = useMutation({
    mutationFn: billingApi.checkout,
    onSuccess: goToCheckout,
    meta: { pending: 'feedback.billing.openingCheckout', success: false },
  })
  const pay = useMutation({
    mutationFn: (invoice: Invoice) => billingApi.pay(invoice.id),
    onSuccess: goToCheckout,
    meta: { pending: 'feedback.billing.openingCheckout', success: false },
  })
  const refresh = () => queryClient.invalidateQueries({ queryKey: billingKeys.all })
  const cancel = useMutation({
    mutationFn: billingApi.cancel,
    onSettled: refresh,
    meta: { success: 'feedback.billing.cancelled' },
  })
  const resume = useMutation({
    mutationFn: billingApi.resume,
    onSettled: refresh,
    meta: { success: 'feedback.billing.resumed' },
  })

  return {
    summary,
    invoices: invoiceRows,
    data,
    addPayment,
    download,
    changePlan,
    pay,
    cancel,
    resume,
  }
}
