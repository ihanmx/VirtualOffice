import { ChartLine, ChevronRight, CircleHelp, ShieldCheck } from 'lucide-react'
import { paths } from '@/app/router/paths'
import { cn } from '@/shared/utils/cn'
import { useSiteText } from '../../hooks/useSiteText'
import { isSiteLink } from '../../utils/siteLinks'
import { SectionHeading } from '../SectionHeading'
import { SiteLink } from '../SiteLink'

interface LearnItem {
  title: string
  body: string
  link: string
  /** Only in the backend's text. */
  to?: string
}

/** Icon, icon tile colours and target page — same order as the locale items. */
const CARDS = [
  { icon: ChartLine, tile: 'bg-background-primary text-fg-primary', to: paths.web.features },
  { icon: ShieldCheck, tile: 'bg-surface-primary text-fg-primary', to: paths.web.security },
  { icon: CircleHelp, tile: 'bg-success-subtle text-fg-success', to: paths.web.help },
]

/** "Learn more about Cirvo" — 3 link cards over a gradient line. */
export function LearnMoreSection() {
  const { t, list } = useSiteText('home')
  const items = list<LearnItem>('home.learnMore.items')

  return (
    <section className="bg-surface py-14 sm:py-20 lg:py-24">
      <SectionHeading title={t('home.learnMore.title')} />
      <div className="relative mt-12">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-18 hidden h-3.5 bg-brand-gradient lg:block"
        />
        <ul className="relative web-container grid gap-6 lg:grid-cols-3">
          {items.map((item, index) => {
            const card = CARDS[index] ?? CARDS[0]!
            const Icon = card.icon
            return (
              <li
                key={item.title}
                className="flex flex-col rounded-16 border border-line-soft bg-surface p-6"
              >
                <span
                  className={cn('flex size-12 items-center justify-center rounded-8', card.tile)}
                >
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-5 text-h6 font-bold text-fg-default">{item.title}</h3>
                <p className="mt-3 text-body-2 text-fg-slate">{item.body}</p>
                <SiteLink
                  to={isSiteLink(item.to) ? item.to : card.to}
                  className="mt-3 inline-flex min-h-11 items-center gap-3 self-start font-brand text-body-1 text-fg-primary hover:text-fg-link-hover sm:px-4"
                >
                  {item.link}
                  <ChevronRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                </SiteLink>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
