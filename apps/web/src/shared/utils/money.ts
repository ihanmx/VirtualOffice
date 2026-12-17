/**
 * 120, "USD" → "$120.00" (localized).
 * Pass `{ trailingZeroDisplay: 'stripIfInteger' }` for prices like "$8".
 */
export function formatMoney(
  amount: number,
  currency: string,
  locale: string,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency, ...options }).format(amount)
}
