import {
  ChartLine,
  HardDriveUpload,
  ListChecks,
  Search,
  SquareDashed,
  Star,
  Ticket,
  type LucideIcon,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { paths } from '@/app/router/paths'
import { Input } from '@/shared/components/atoms'
import { AsyncContent } from '@/shared/components/molecules'
import { cn } from '@/shared/utils/cn'
import { ContactBlock } from '../components/ContactBlock'
import { FaqList } from '../components/FaqList'
import { PageIntro } from '../components/PageIntro'
import { SectionHeading } from '../components/SectionHeading'
import { useSiteContent } from '../hooks/useSiteContent'
import { helpSchema } from '../schema/site.schema'

/** Icon + tile colours per topic id. */
const TOPIC_STYLES: Record<string, { icon: LucideIcon; tile: string }> = {
  start: { icon: Star, tile: 'bg-background-primary text-fg-primary' },
  office: { icon: SquareDashed, tile: 'bg-background-primary text-brand-to' },
  attendance: { icon: ListChecks, tile: 'bg-background-primary text-brand-to' },
  reports: { icon: ChartLine, tile: 'bg-warning-subtle text-fg-warning' },
  drive: { icon: HardDriveUpload, tile: 'bg-success-subtle text-fg-success' },
  account: { icon: Ticket, tile: 'bg-error-subtle text-fg-error' },
}

/** Help center — source: docs/ui/01-web/Help.png. Text and articles: GET /site/help. */
export function HelpPage() {
  const { t } = useTranslation()
  const help = useSiteContent('help', helpSchema)
  const content = help.data
  const [query, setQuery] = useState('')
  const [topicId, setTopicId] = useState<string | null>(null)
  const results = useRef<HTMLElement>(null)

  // The heading and the contact block stay readable while the content loads or if it fails.
  const hero = content?.hero ?? {
    badge: t('help.badge'),
    title: t('help.title'),
    text: t('help.subtitle'),
  }
  const support = content?.support ?? {
    title: t('help.support.title'),
    text: t('help.support.body'),
    button: { label: t('help.support.cta'), to: paths.web.contact },
  }

  const needle = query.trim().toLowerCase()
  const filtering = needle !== '' || topicId !== null
  const articles = (content?.articles ?? []).filter((article) =>
    filtering
      ? (!topicId || article.topic === topicId) &&
        `${article.q} ${article.a}`.toLowerCase().includes(needle)
      : article.top,
  )
  const topicTitle = content?.topics.find((topic) => topic.id === topicId)?.title ?? ''

  const chooseTopic = (id: string) => {
    setTopicId(id === topicId ? null : id)
    results.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <PageIntro badge={hero.badge} title={hero.title} subtitle={hero.text}>
        <div className="relative mt-8 w-full max-w-211">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-fg-muted"
          />
          <Input
            type="search"
            aria-label={content?.search.label ?? t('help.searchLabel')}
            placeholder={content?.search.placeholder ?? t('help.searchPlaceholder')}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-14 rounded-24 ps-12 text-body-1 placeholder:text-fg-muted sm:h-18"
          />
        </div>

        {content && (
          <ul className="mt-8 grid w-full gap-4 text-start sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {content.topics.map((topic) => {
              const { icon: Icon, tile } = TOPIC_STYLES[topic.id] ?? TOPIC_STYLES.start!
              const count = content.articles.filter((article) => article.topic === topic.id).length
              return (
                <li key={topic.id}>
                  <button
                    type="button"
                    aria-pressed={topic.id === topicId}
                    onClick={() => chooseTopic(topic.id)}
                    className="flex h-full w-full cursor-pointer flex-col items-start rounded-24 border-2 border-transparent bg-surface p-5 text-start transition-colors hover:border-line-soft aria-pressed:border-brand-to sm:px-4 sm:py-10"
                  >
                    <span
                      className={cn('flex size-12 items-center justify-center rounded-8', tile)}
                    >
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="mt-4 text-h6 font-bold text-fg-default sm:mt-8">
                      {topic.title}
                    </span>
                    <span className="mt-3 text-body-2 text-fg-slate">{topic.text}</span>
                    <span className="mt-3 text-body-2 text-brand-to">
                      {content.labels.count.replace('{n}', String(count))}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </PageIntro>

      <section ref={results} className="bg-surface py-14 sm:py-20 lg:py-24">
        <div className="web-container">
          <AsyncContent
            isPending={help.isPending}
            isError={help.isError}
            onRetry={() => void help.refetch()}
            loadingLabel={t('common.loading')}
            errorMessage={t('help.loadFailed')}
          >
            {content && (
              <>
                <SectionHeading
                  title={filtering ? content.labels.results : content.labels.most_read}
                  subtitle={topicTitle}
                />
                {articles.length > 0 ? (
                  <FaqList
                    items={articles.map(({ q, a }) => ({ question: q, answer: a }))}
                    className="mt-8 sm:gap-6"
                    itemClassName="bg-background sm:px-12 xl:px-20"
                  />
                ) : (
                  <p
                    role="status"
                    className="mt-8 rounded-24 bg-background px-6 py-6 text-center text-body-1 text-fg-slate"
                  >
                    {content.labels.no_match.replace('{query}', () => query.trim() || topicTitle)}
                  </p>
                )}
              </>
            )}
          </AsyncContent>

          <div className="mt-6">
            <ContactBlock {...support} />
          </div>
        </div>
      </section>
    </>
  )
}
