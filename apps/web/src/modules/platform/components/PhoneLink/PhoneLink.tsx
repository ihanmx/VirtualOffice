import { formatPhone } from '@/shared/utils/phone'

/** A phone number that starts a call; always written left to right. */
export function PhoneLink({ phone }: { phone: string }) {
  return (
    <a href={`tel:${phone}`} dir="ltr" className="text-fg-link hover:text-fg-link-hover">
      {formatPhone(phone)}
    </a>
  )
}
