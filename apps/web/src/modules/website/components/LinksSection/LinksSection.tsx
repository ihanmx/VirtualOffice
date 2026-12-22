import { Globe, Link2, LockKeyhole, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { buttonVariants } from '@/shared/components/atoms'
import { StatusBadge } from '@/shared/components/molecules'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { FeatureSplit } from '../FeatureSplit'

interface AccessLink {
  title: string
  meta: string
}

/** Icons in the same order as the locale items. */
const ICONS = [Link2, Globe, UserRound, LockKeyhole]

/** "Links that open the right door" — static list of access link types (UI only). */
export function LinksSection() {
  const { t } = useTranslation()
  const items = useTranslatedList<AccessLink>('home.links.items')

  return (
    <FeatureSplit
      className="bg-surface"
      title={t('home.links.title')}
      subtitle={t('home.links.subtitle')}
      panel="violet"
      action={
        <Link
          to={paths.web.security}
          className={buttonVariants({
            variant: 'neutral',
            className: 'border-line-strong px-4 text-fg-slate',
          })}
        >
          {t('home.links.cta')}
        </Link>
      }
      visual={
        <ul className="flex flex-col gap-2.5">
          {items.map((item, index) => {
            const Icon = ICONS[index] ?? Link2
            return (
              <li
                key={item.title}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1 rounded-12 border border-line-strong bg-background px-4 py-3 sm:flex sm:px-5"
              >
                <Icon aria-hidden="true" className="size-5 shrink-0 text-info" />
                <div className="min-w-0 flex-1">
                  <p className="text-body-3 text-fg-default">{item.title}</p>
                  <p className="text-body-3 text-fg-slate">{item.meta}</p>
                </div>
                <StatusBadge
                  tone="success"
                  className="bg-transparent max-sm:col-start-2 max-sm:justify-self-start max-sm:px-0"
                >
                  {t('home.links.active')}
                </StatusBadge>
              </li>
            )
          })}
        </ul>
      }
    />
  )
}
