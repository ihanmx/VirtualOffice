import { ShieldCheck, Star, UserLock, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { cn } from '@/shared/utils/cn'
import { SectionHeading } from '../SectionHeading'

interface Value {
  title: string
  short: string
  headline: string
  headlineMuted: string
  product: string
}

/** Icon + tile colours per value (same order as the locale items). */
const ICONS: { icon: LucideIcon; tile: string }[] = [
  { icon: ShieldCheck, tile: 'bg-background-primary text-brand-to' },
  { icon: UserLock, tile: 'bg-surface-primary text-brand-from' },
  { icon: Star, tile: 'bg-background-primary text-brand-to' },
]

/** Report columns shown for "Honest numbers" (% filled + colour). */
const COLUMNS = [
  { key: 'connected', value: 65, color: 'bg-brand-to' },
  { key: 'idle', value: 20, color: 'bg-line-strong' },
  { key: 'audioVideo', value: 52, color: 'bg-brand-via' },
]

/** About → "What we believe": pick a value on the left, read how it shows in the product. */
export function ValuesSection() {
  const { t } = useTranslation()
  const values = useTranslatedList<Value>('about.values.items')
  const [active, setActive] = useState(0)
  const current = values[active]

  return (
    <section className="bg-background py-20 lg:py-24">
      <div className="mx-auto max-w-320 px-6 xl:px-0">
        <SectionHeading title={t('about.values.title')} />
        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[514px_1fr]">
          <div role="tablist" aria-orientation="vertical" className="flex flex-col gap-6">
            {values.map((value, index) => {
              const { icon: Icon, tile } = ICONS[index] ?? ICONS[0]!
              const selected = index === active
              return (
                <button
                  key={value.title}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActive(index)}
                  className={cn(
                    'flex cursor-pointer items-center gap-5 rounded-12 border-2 bg-surface px-4 py-4 text-start transition-colors',
                    selected ? 'border-brand-to' : 'border-transparent hover:border-line-soft',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-10 shrink-0 items-center justify-center rounded-8',
                      tile,
                    )}
                  >
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span>
                    <span className="block text-h6 font-bold text-fg-default">{value.title}</span>
                    <span className="mt-1 block text-body-3 text-fg-slate">{value.short}</span>
                  </span>
                </button>
              )
            })}
          </div>

          {current && (
            <div role="tabpanel" className="relative overflow-hidden rounded-24 bg-brand-night p-6">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -end-10 -top-16 size-72 rounded-full bg-fg-slate opacity-60 blur-3xl"
              />
              <p className="relative text-body-3 font-semibold text-fg-inverse">{current.title}</p>
              <p className="relative mt-6 text-h5 font-bold text-fg-inverse">
                {current.headline} <span className="text-line-subtle">{current.headlineMuted}</span>
              </p>
              <div className="relative mt-6 grid gap-6 rounded-16 bg-night-card p-4 sm:grid-cols-2 sm:items-center">
                <div>
                  <p className="text-body-3 font-semibold text-fg-inverse">
                    {t('about.values.inProduct')}
                  </p>
                  <p className="mt-3 text-body-3 text-fg-inverse">{current.product}</p>
                </div>
                {active === 0 && (
                  <ul className="flex flex-col gap-3">
                    {COLUMNS.map((column) => (
                      <li key={column.key}>
                        <span className="text-body-4 text-fg-inverse">
                          {t(`about.values.columns.${column.key}`)}
                        </span>
                        <span className="mt-1.5 block h-1 rounded-full bg-line-subtle">
                          <span
                            className={cn('block h-full rounded-full', column.color)}
                            style={{ width: `${column.value}%` }}
                          />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
