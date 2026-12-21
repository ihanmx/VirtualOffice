import { z } from 'zod'
import { ApiClient, organizationContext } from '@/services/api'

/** Plan & billing (docs/api/backend/07-API-REFERENCE.md, "Plans and billing"). Money is in cents. */
const meter = z.object({ used: z.number(), limit: z.number().nullable() })

export const billingSchema = z
  .object({
    subscription: z
      .object({
        plan: z.string(),
        plan_name: z.string(),
        status: z.string(),
        interval: z.enum(['month', 'year']).nullish(),
        seats: z.number().nullish(),
        trial_ends_at: z.string().nullish(),
        price_per_seat: z.number().default(0),
        current_period_end: z.string().nullish(),
        /** Renewal stopped: the plan runs to the end of the period, then the free plan. */
        cancel_at_period_end: z.boolean().default(false),
      })
      .loose(),
    usage: z
      .object({
        seats: meter,
        workspaces: meter,
        storage_bytes: meter,
        guest_minutes: meter,
      })
      .loose(),
    plans: z.array(z.object({ key: z.string(), name: z.string() }).loose()).default([]),
    currency: z.string().default('USD'),
    payments_enabled: z.boolean().default(false),
  })
  .loose()

export const invoiceDtoSchema = z
  .object({
    id: z.string(),
    number: z.string().nullish(),
    status: z.string(),
    plan: z.string().nullish(),
    from_plan: z.string().nullish(),
    amount: z.number().default(0),
    currency: z.string().default('USD'),
    period_start: z.string().nullish(),
    created_at: z.string().nullish(),
    payable: z.boolean().default(false),
  })
  .loose()

export type BillingDto = z.infer<typeof billingSchema>
export type InvoiceDto = z.infer<typeof invoiceDtoSchema>

export const billingKeys = {
  all: ['billing'] as const,
  summary: () => [...billingKeys.all, organizationContext.get()] as const,
  invoices: () => [...billingKeys.all, organizationContext.get(), 'invoices'] as const,
}

const checkoutSchema = z.object({ checkout_url: z.string() }).loose()
const billing = (path = '') => organizationContext.path(`/billing${path}`)

export const billingApi = {
  get(): Promise<BillingDto> {
    return ApiClient.get(billing(), { schema: billingSchema })
  },
  invoices(): Promise<InvoiceDto[]> {
    return ApiClient.getAll(billing('/invoices'), { schema: invoiceDtoSchema })
  },
  /** The payment provider's checkout page; the payer comes back to `return_path`. */
  checkout(body: {
    plan: string
    interval: 'month' | 'year'
    seats: number
  }): Promise<{ checkout_url: string }> {
    return ApiClient.post(
      billing('/checkout'),
      { ...body, return_path: window.location.pathname },
      { schema: checkoutSchema },
    )
  },
  pay(invoiceId: string): Promise<{ checkout_url: string }> {
    return ApiClient.post(
      billing(`/invoices/${encodeURIComponent(invoiceId)}/pay`),
      { return_path: window.location.pathname },
      { schema: checkoutSchema },
    )
  },
  /** Stop renewing (runs to the end of the paid period). */
  async cancel(): Promise<void> {
    await ApiClient.post(billing('/cancel'))
  },
  /** Undo a cancellation before the period ends. */
  async resume(): Promise<void> {
    await ApiClient.post(billing('/resume'))
  },
  pdf(invoiceId: string): Promise<Blob> {
    return ApiClient.get(billing(`/invoices/${encodeURIComponent(invoiceId)}/pdf`), {
      responseType: 'blob',
    })
  },
}
