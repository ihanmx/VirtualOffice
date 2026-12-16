import { Lock } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { cn } from '@/shared/utils/cn'
import './virtual-office.css'

const SPEAKER_INTERVAL_MS = 2800

const avatarTones = {
  lavender: 'bg-surface-primary text-fg-primary',
  teal: 'bg-surface-secondary text-fg-secondary',
  slate: 'bg-background text-info',
  cream: 'bg-warning-subtle text-fg-warning',
}

function Avatar({
  initials,
  tone,
  className,
}: {
  initials: string
  tone: keyof typeof avatarTones
  className?: string
}) {
  return (
    <span
      className={cn(
        'flex size-9 items-center justify-center rounded-full text-body-3 font-bold ring-2 ring-surface',
        avatarTones[tone],
        className,
      )}
    >
      {initials}
    </span>
  )
}

function Room({
  label,
  tag,
  live = false,
  children,
}: {
  label: string
  tag: ReactNode
  live?: boolean
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'relative min-h-41 rounded-[14px] border p-4',
        live ? 'border-line-strong bg-background' : 'border-line-soft bg-surface',
      )}
    >
      <div className="flex items-center justify-between gap-2 text-body-3 text-fg-slate">
        <span className="font-medium">{label}</span>
        <span className="flex items-center gap-1">{tag}</span>
      </div>
      {children}
    </div>
  )
}

/** Pauses the loops while the card is off-screen; switches the active speaker every 2.8s. */
function useLiveOffice() {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  const [speaker, setSpeaker] = useState<0 | 1>(0)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry?.isIntersecting ?? false),
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!inView || reduced) return
    const id = window.setInterval(() => setSpeaker((s) => (s === 0 ? 1 : 0)), SPEAKER_INTERVAL_MS)
    return () => window.clearInterval(id)
  }, [inView])

  return { ref, inView, speaker }
}

/** Features → "Virtual office": four live rooms + who's online. UI only (demo data). */
export function VirtualOfficeCard() {
  const { t } = useTranslation()
  const { ref, inView, speaker } = useLiveOffice()

  const tiles = [
    { name: t('features.office.mentorTile'), bg: 'vo-tile-violet', text: 'text-fg-primary' },
    { name: t('features.office.studentTile'), bg: 'vo-tile-teal', text: 'text-fg-secondary' },
  ]

  return (
    <div
      ref={ref}
      className={cn(
        'flex h-full flex-col justify-center rounded-24 bg-background-primary p-6 sm:p-12',
        !inView && 'vo-paused',
      )}
    >
      <h3 className="text-h5 font-bold text-fg-default">{t('features.office.title')}</h3>
      <p className="mt-3 text-body-2 text-fg-slate">{t('features.office.subtitle')}</p>

      <div aria-hidden="true" className="mt-4 grid gap-6 sm:grid-cols-2">
        <Room label={t('features.office.lobby')} tag={t('features.office.public')} live>
          <Avatar initials="SA" tone="lavender" className="vo-sa absolute start-3 top-11" />
          <Avatar initials="OM" tone="teal" className="vo-om absolute start-14 top-10" />
          <Avatar initials="LK" tone="slate" className="vo-lk absolute start-30 top-12" />
        </Room>

        <Room
          label={t('features.office.mentorRoom')}
          tag={
            <>
              <Lock className="size-3.5" />
              {t('features.office.private')}
            </>
          }
        >
          <div className="mt-3 grid grid-cols-[3fr_2fr] gap-2">
            {tiles.map((tile, index) => (
              <div
                key={tile.name}
                className={cn(
                  'vo-tile relative flex h-25 items-end rounded-[10px] p-2',
                  tile.bg,
                  speaker === index && 'speaking',
                )}
              >
                <span className="vo-meter absolute end-2.5 top-2 flex h-3 items-end gap-0.5">
                  {[0, 1, 2].map((bar) => (
                    <span
                      key={bar}
                      className="vo-bar h-full w-0.75 rounded-full bg-action-primary"
                    />
                  ))}
                </span>
                <span className="vo-idle absolute end-2.5 top-1 text-body-3 text-fg-slate">
                  ···
                </span>
                <span className={cn('text-label-3 font-semibold', tile.text)}>{tile.name}</span>
              </div>
            ))}
          </div>
        </Room>

        <Room label={t('features.office.lounge')} tag={t('features.office.proximity')}>
          <div className="mt-3 flex items-center gap-4">
            <span className="vo-pill flex gap-2 rounded-full border-2 border-dashed bg-[rgb(139_92_246/0.06)] p-1.5">
              <Avatar initials="HM" tone="lavender" />
              <Avatar initials="RJ" tone="cream" />
            </span>
            <Avatar initials="AD" tone="slate" className="vo-ad" />
          </div>
        </Room>

        <Room label={t('features.office.focusRoom')} tag={t('features.office.quiet')}>
          <Avatar initials="TZ" tone="teal" className="vo-tz absolute start-3 top-11" />
          <Avatar initials="MB" tone="slate" className="vo-mb absolute start-11 top-10" />
        </Room>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4 rounded-12 bg-background px-4 py-3">
        <span aria-hidden="true" className="flex -space-x-1.5 rtl:space-x-reverse">
          {[
            ['OH', 'bg-action-primary'],
            ['LM', 'bg-warning-hover'],
            ['SN', 'bg-info'],
            ['HF', 'bg-action-secondary'],
            ['FA', 'bg-warning'],
          ].map(([initials, bg]) => (
            <span
              key={initials}
              className={cn(
                'flex size-6 items-center justify-center rounded-full text-caption-1 font-semibold text-white ring-1 ring-fg-default',
                bg,
              )}
            >
              {initials}
            </span>
          ))}
        </span>
        <span className="flex-1 text-body-2 text-fg-slate">{t('features.office.online')}</span>
        <Link
          to={paths.web.demo}
          className="font-brand text-body-1 text-fg-primary hover:text-fg-link-hover"
        >
          {t('features.office.demo')}
        </Link>
      </div>
    </div>
  )
}
