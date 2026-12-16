import {
  BookText,
  ChartLine,
  HardDriveUpload,
  ListChecks,
  MoveRight,
  Search,
  SquareDashed,
  Star,
  Ticket,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { buttonVariants, Input } from '@/shared/components/atoms'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { cn } from '@/shared/utils/cn'
import { PageIntro } from '../components/PageIntro'
import { SectionHeading } from '../components/SectionHeading'

interface Topic {
  title: string
  body: string
  articles: string
}

/** Icon + tile colours per topic (same order as the locale items). */
const TOPICS: { icon: LucideIcon; tile: string }[] = [
  { icon: Star, tile: 'bg-background-primary text-fg-primary' },
  { icon: SquareDashed, tile: 'bg-background-primary text-brand-to' },
  { icon: ListChecks, tile: 'bg-background-primary text-brand-to' },
  { icon: ChartLine, tile: 'bg-warning-subtle text-fg-warning' },
  { icon: HardDriveUpload, tile: 'bg-success-subtle text-fg-success' },
  { icon: Ticket, tile: 'bg-error-subtle text-fg-error' },
]

/** Help center — source: docs/ui/01-web/Help.png. Only the intro text slides up. */
export function HelpPage() {
  const { t } = useTranslation()
  const topics = useTranslatedList<Topic>('help.topics')
  const articles = useTranslatedList('help.mostRead.items')
  const [query, setQuery] = useState('')

  const visible = articles.filter((article) =>
    article.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <>
      <PageIntro badge={t('help.badge')} title={t('help.title')} subtitle={t('help.subtitle')}>
        <div className="relative mt-8 w-full max-w-211">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-fg-muted"
          />
          <Input
            type="search"
            aria-label={t('help.searchLabel')}
            placeholder={t('help.searchPlaceholder')}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-18 rounded-24 ps-12 text-body-1 placeholder:text-fg-muted"
          />
        </div>

        <ul className="mt-8 grid w-full gap-6 text-start sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic, index) => {
            const { icon: Icon, tile } = TOPICS[index] ?? TOPICS[0]!
            return (
              <li key={topic.title} className="rounded-24 bg-surface px-4 pt-10 pb-10">
                <span className={cn('flex size-12 items-center justify-center rounded-8', tile)}>
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h2 className="mt-8 text-h6 font-bold text-fg-default">{topic.title}</h2>
                <p className="mt-3 text-body-2 text-fg-slate">{topic.body}</p>
                <p className="mt-3 text-body-2 text-brand-to">{topic.articles}</p>
              </li>
            )
          })}
        </ul>
      </PageIntro>

      <section className="bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-320 px-6 xl:px-0">
          <SectionHeading title={t('help.mostRead.title')} />
          <ul className="mt-8 flex flex-col gap-6">
            {visible.map((article) => (
              <li
                key={article}
                className="flex items-center gap-2 rounded-24 bg-background px-6 py-6 sm:px-20"
              >
                <BookText aria-hidden="true" className="size-5 shrink-0 text-fg-muted" />
                <span className="flex-1 text-body-1 text-fg-default">{article}</span>
                <MoveRight aria-hidden="true" className="size-5 shrink-0 rtl:rotate-180" />
              </li>
            ))}
            {visible.length === 0 && (
              <li className="rounded-24 bg-background px-6 py-6 text-center text-body-1 text-fg-slate">
                {t('help.mostRead.empty')}
              </li>
            )}
          </ul>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-6 rounded-24 bg-background px-6 py-8 sm:px-20">
            <div>
              <h2 className="text-h6 font-bold text-fg-default">{t('help.support.title')}</h2>
              <p className="mt-4 text-body-2 text-fg-muted">{t('help.support.body')}</p>
            </div>
            <Link to={paths.web.contact} className={buttonVariants({ className: 'px-4' })}>
              {t('help.support.cta')}
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
