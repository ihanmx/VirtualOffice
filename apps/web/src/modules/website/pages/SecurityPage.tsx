import {
  Check,
  HardDriveUpload,
  MonitorCog,
  Phone,
  ShieldCheck,
  TimerReset,
  UserLock,
  type LucideIcon,
} from 'lucide-react'
import { buttonVariants } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'
import { useSiteText } from '../hooks/useSiteText'
import { PageIntro } from '../components/PageIntro'
import { SectionHeading } from '../components/SectionHeading'
import { SiteLink } from '../components/SiteLink'

interface Pillar {
  title: string
  body: string
}

/** Icon + tile colours per pillar (same order as the locale items). */
const PILLARS: { icon: LucideIcon; tile: string }[] = [
  { icon: UserLock, tile: 'bg-background-primary text-fg-primary' },
  { icon: ShieldCheck, tile: 'bg-background-primary text-fg-primary' },
  { icon: MonitorCog, tile: 'bg-background-primary text-fg-primary' },
  { icon: HardDriveUpload, tile: 'bg-success-subtle text-fg-success' },
  { icon: Phone, tile: 'bg-warning-subtle text-fg-warning' },
  { icon: TimerReset, tile: 'bg-error-subtle text-fg-error' },
]

const SECURITY_EMAIL = 'security@cirvo.app'

/** Security page — source: docs/ui/01-web/Secuirty.png. Only the intro text slides up. */
export function SecurityPage() {
  const { t, list, link } = useSiteText('security')
  const pillars = list<Pillar>('security.pillars')
  const columns = list<string[]>('security.protect.columns', [
    list('security.protect.left'),
    list('security.protect.right'),
  ])

  return (
    <>
      <PageIntro
        badge={t('security.badge')}
        title={t('security.title')}
        subtitle={t('security.subtitle')}
      >
        <ul className="mt-8 grid w-full gap-4 text-start sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {pillars.map((pillar, index) => {
            const { icon: Icon, tile } = PILLARS[index % PILLARS.length]!
            return (
              <li
                key={pillar.title}
                className="rounded-24 bg-surface p-5 sm:px-4 sm:pt-11 sm:pb-12"
              >
                <span className={cn('flex size-12 items-center justify-center rounded-8', tile)}>
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h2 className="mt-4 text-h6 font-bold text-fg-default sm:mt-8">{pillar.title}</h2>
                <p className="mt-3 text-body-2 text-fg-slate">{pillar.body}</p>
              </li>
            )
          })}
        </ul>
      </PageIntro>

      <section className="bg-surface py-14 sm:py-20 lg:py-24">
        <div className="web-container">
          <SectionHeading title={t('security.protect.title')} />
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {columns.map((items, column) => (
              <ul
                key={column}
                className="flex flex-col gap-6 rounded-24 bg-background p-6 sm:gap-14 sm:py-14"
              >
                {items.map((item) => (
                  <li key={item} className="flex items-center gap-4 text-body-1 text-fg-default">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white">
                      <Check aria-hidden="true" className="size-5" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-6 rounded-24 bg-background px-6 py-8 max-sm:text-center sm:px-12 xl:px-20">
            <div className="max-sm:w-full">
              <h2 className="text-h6 font-bold text-fg-default">{t('security.report.title')}</h2>
              <p className="mt-4 text-body-2 text-fg-muted">
                {t('security.report.body', { email: SECURITY_EMAIL })}
              </p>
            </div>
            <SiteLink
              to={link('security.report.to', `mailto:${SECURITY_EMAIL}`)}
              className={buttonVariants({
                variant: 'neutral',
                className: 'border-line-strong px-4 text-fg-slate max-sm:w-full',
              })}
            >
              {t('security.report.cta')}
            </SiteLink>
          </div>
        </div>
      </section>
    </>
  )
}
