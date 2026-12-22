import { buttonVariants } from '@/shared/components/atoms'
import { SiteLink } from '../SiteLink'

export interface ContactBlockProps {
  title: string
  text: string
  button: { label: string; to: string }
}

/** "Still need help?" — a short question with one button (Help and Terms). */
export function ContactBlock({ title, text, button }: ContactBlockProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-6 rounded-24 bg-background px-6 py-8 max-sm:text-center sm:px-12 xl:px-20">
      <div className="max-sm:w-full">
        <h2 className="text-h6 font-bold text-fg-default">{title}</h2>
        <p className="mt-4 text-body-2 text-fg-muted">{text}</p>
      </div>
      <SiteLink to={button.to} className={buttonVariants({ className: 'px-4 max-sm:w-full' })}>
        {button.label}
      </SiteLink>
    </div>
  )
}
