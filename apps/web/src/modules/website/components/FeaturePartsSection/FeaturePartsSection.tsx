import {
  CalendarDays,
  ChartLine,
  Globe,
  HardDriveUpload,
  Link2,
  LockKeyhole,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { StatusBadge } from '@/shared/components/molecules'
import { cn } from '@/shared/utils/cn'
import { useSiteText } from '../../hooks/useSiteText'
import { SectionHeading } from '../SectionHeading'
import { VirtualOfficeCard } from '../VirtualOfficeCard'

function PartCard({
  id,
  icon: Icon,
  iconClass,
  title,
  subtitle,
  children,
}: {
  /** For links to this part (`/features#…`). */
  id?: string
  icon: LucideIcon
  iconClass: string
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <article
      id={id}
      className="flex scroll-mt-24 flex-col rounded-24 border border-line-soft bg-surface p-5 sm:p-6"
    >
      <header className="flex items-center gap-4 sm:gap-6">
        <span className={cn('flex size-10 items-center justify-center rounded-8', iconClass)}>
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <h3 className="text-h6 font-bold text-fg-default">{title}</h3>
      </header>
      <p className="mt-3 text-body-2 text-fg-slate">{subtitle}</p>
      <div className="mt-6 flex-1">{children}</div>
    </article>
  )
}

interface TimelineEvent {
  label: string
  time: string
}
const TIMELINE_DOTS = ['bg-success', 'bg-info', 'bg-error', 'bg-success']

/** Weekly punctuality bars (% of the tallest); the last week is highlighted. */
const REPORT_BARS = [23, 35, 49, 24, 54, 66, 80, 100]

/** Schedule blocks per weekday: top offset + height in px of a 120px track, colour. */
const SCHEDULE = [
  { top: 0, height: 48, color: 'bg-brand-from' },
  { top: 0, height: 48, color: 'bg-brand-from' },
  { top: 20, height: 28, color: 'bg-brand-to' },
  { top: 58, height: 58, color: 'bg-info' },
  { top: 58, height: 58, color: 'bg-info' },
  { top: 31, height: 17, color: 'bg-action-secondary' },
  null,
]

interface Upload {
  title: string
  status: string
}

interface AccessRow {
  label: string
  meta: string
}
const ACCESS_ICONS = [
  { icon: LockKeyhole, color: 'text-info' },
  { icon: Globe, color: 'text-fg-warning' },
  { icon: Link2, color: 'text-fg-secondary' },
]

/** Features → "Six parts that work together" bento grid. Static demo data (UI only). */
export function FeaturePartsSection() {
  const { t, list } = useSiteText('features')
  const timeline = list<TimelineEvent>('features.parts.attendance.events')
  const uploads = list<Upload>('features.parts.recordings.uploads', [
    { title: t('features.parts.recordings.first'), status: t('home.recordings.uploaded') },
    { title: t('features.parts.recordings.second'), status: t('home.recordings.uploading') },
  ])
  const days = list('features.parts.schedules.days')
  const access = list<AccessRow>('features.parts.links.items')

  return (
    <section className="bg-surface py-14 sm:py-20 lg:py-24">
      <div className="web-container">
        <SectionHeading title={t('features.parts.title')} subtitle={t('features.parts.subtitle')} />

        <div className="mt-10 grid gap-4 sm:mt-12 sm:gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 lg:row-span-2">
            <VirtualOfficeCard />
          </div>

          <PartCard
            icon={CalendarDays}
            iconClass="bg-background text-info"
            title={t('features.parts.attendance.title')}
            subtitle={t('features.parts.attendance.subtitle')}
          >
            <ol className="border-s border-line-soft ps-3">
              {timeline.map((event, index) => (
                <li key={event.label} className="relative flex justify-between gap-4 py-1.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute -start-3.75 top-3 size-1.5 rounded-full',
                      TIMELINE_DOTS[index % TIMELINE_DOTS.length],
                    )}
                  />
                  <span className="text-body-3 text-fg-default">{event.label}</span>
                  <span className="shrink-0 text-body-4 text-fg-slate">{event.time}</span>
                </li>
              ))}
            </ol>
            <StatusBadge tone="success" className="mt-4">
              {t('features.parts.attendance.status')}
            </StatusBadge>
          </PartCard>

          <PartCard
            icon={ChartLine}
            iconClass="bg-background text-info"
            title={t('features.parts.reports.title')}
            subtitle={t('features.parts.reports.subtitle')}
          >
            <p className="flex items-center gap-4">
              <span className="text-h4 font-bold text-fg-default">
                {t('features.parts.reports.metric', { defaultValue: '93%' })}
              </span>
              <span className="text-body-2 text-fg-success">
                {t('features.parts.reports.trend', { defaultValue: '▲ 15%' })}
              </span>
            </p>
            <p className="mt-2 text-body-2 text-fg-slate">{t('features.parts.reports.caption')}</p>
            <div aria-hidden="true" className="mt-6 flex h-36 items-end gap-4">
              {REPORT_BARS.map((height, index) => (
                <span
                  key={index}
                  className={cn(
                    'flex-1 rounded-t-2',
                    index === REPORT_BARS.length - 1 ? 'bg-info' : 'bg-brand-to',
                  )}
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </PartCard>

          <PartCard
            icon={CalendarDays}
            iconClass="bg-success-subtle text-fg-success"
            title={t('features.parts.schedules.title')}
            subtitle={t('features.parts.schedules.subtitle')}
          >
            <div aria-hidden="true" className="grid grid-cols-7 gap-3">
              {days.map((day, index) => {
                const block = SCHEDULE[index]
                return (
                  <div key={index} className="flex flex-col items-center gap-4">
                    <div className="relative h-30 w-full">
                      {block && (
                        <span
                          className={cn('absolute inset-x-0 rounded-8', block.color)}
                          style={{ top: block.top, height: block.height }}
                        />
                      )}
                    </div>
                    <span className="text-body-2 text-fg-default">{day}</span>
                  </div>
                )
              })}
            </div>
          </PartCard>

          <PartCard
            icon={HardDriveUpload}
            iconClass="bg-success-subtle text-fg-success"
            title={t('features.parts.recordings.title')}
            subtitle={t('features.parts.recordings.subtitle')}
          >
            <ul className="mt-6 flex flex-col gap-4">
              {uploads.map((upload, index) => (
                <li key={upload.title} className="flex items-center justify-between gap-3">
                  <span className="text-body-2 text-fg-default">{upload.title}</span>
                  <StatusBadge tone={index === 0 ? 'success' : 'info'}>{upload.status}</StatusBadge>
                </li>
              ))}
            </ul>
            <div className="mt-6 h-1 overflow-hidden rounded-full bg-line-subtle">
              <div className="h-full w-[46%] rounded-full bg-brand-gradient" />
            </div>
          </PartCard>

          <PartCard
            id="access-links"
            icon={Link2}
            iconClass="bg-info-subtle text-info"
            title={t('features.parts.links.title')}
            subtitle={t('features.parts.links.subtitle')}
          >
            <ul className="flex flex-col gap-3">
              {access.map((row, index) => {
                const { icon: Icon, color } = ACCESS_ICONS[index] ?? ACCESS_ICONS[0]!
                return (
                  <li
                    key={row.label}
                    className="flex items-center gap-2 rounded-8 border border-line-strong bg-background px-4 py-2"
                  >
                    <Icon aria-hidden="true" className={cn('size-5 shrink-0', color)} />
                    <span className="flex-1 text-body-2 text-fg-default">{row.label}</span>
                    <span className="text-body-3 text-fg-slate">{row.meta}</span>
                  </li>
                )
              })}
            </ul>
          </PartCard>
        </div>
      </div>
    </section>
  )
}
