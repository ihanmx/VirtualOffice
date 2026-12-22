import { ShieldCheck, Star, UserLock, type LucideIcon } from 'lucide-react'
import { Tabs } from 'radix-ui'
import { ProgressBar } from '@/shared/components/atoms'
import { cn } from '@/shared/utils/cn'
import { useSiteText } from '../../hooks/useSiteText'
import { SectionHeading } from '../SectionHeading'

interface Value {
  title: string
  short: string
  headline: string
  headlineMuted: string
  product: string
  /** Only in the backend's text; the built-in ones are `COLUMNS`. */
  meters?: { label: string; value: number }[]
}

/** Icon + tile colours per value (same order as the locale items). */
const ICONS: { icon: LucideIcon; tile: string }[] = [
  { icon: ShieldCheck, tile: 'bg-background-primary text-brand-to' },
  { icon: UserLock, tile: 'bg-surface-primary text-brand-from' },
  { icon: Star, tile: 'bg-background-primary text-brand-to' },
]

/** Report columns shown for the first value, "Honest numbers" (% filled + colour). */
const COLUMNS = [
  { key: 'connected', value: 65, color: 'bg-brand-to' },
  { key: 'idle', value: 20, color: 'bg-line-strong' },
  { key: 'audioVideo', value: 52, color: 'bg-brand-via' },
]

/** About → "What we believe": Radix Tabs — pick a value, read how it shows in the product. */
export function ValuesSection() {
  const { t, list } = useSiteText('about')
  const values = list<Value>('about.values.items')
  const builtInMeters = COLUMNS.map(({ key, value }) => ({
    label: t(`about.values.columns.${key}`),
    value,
  }))
  const metersOf = (value: Value, index: number) =>
    value.meters ?? (index === 0 ? builtInMeters : [])

  return (
    <section className="bg-background py-14 sm:py-20 lg:py-24">
      <div className="web-container">
        <SectionHeading title={t('about.values.title')} />
        <Tabs.Root
          defaultValue="0"
          orientation="vertical"
          className="mt-10 grid items-start gap-6 sm:mt-12 sm:gap-8 lg:grid-cols-2 xl:grid-cols-[514px_1fr]"
        >
          <Tabs.List aria-label={t('about.values.title')} className="flex flex-col gap-3 sm:gap-6">
            {values.map((value, index) => {
              const { icon: Icon, tile } = ICONS[index] ?? ICONS[0]!
              return (
                <Tabs.Trigger
                  key={value.title}
                  value={String(index)}
                  className="flex cursor-pointer items-center gap-5 rounded-12 border-2 border-transparent bg-surface px-4 py-4 text-start transition-colors hover:border-line-soft data-[state=active]:border-brand-to"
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
                </Tabs.Trigger>
              )
            })}
          </Tabs.List>

          {values.map((value, index) => (
            <Tabs.Content
              key={value.title}
              value={String(index)}
              className="relative overflow-hidden rounded-24 bg-brand-night p-6 focus:outline-none"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -end-10 -top-16 size-72 rounded-full bg-fg-slate opacity-60 blur-3xl"
              />
              <p className="relative text-body-3 font-semibold text-fg-inverse">{value.title}</p>
              <p className="relative mt-6 text-h5 font-bold text-fg-inverse">
                {value.headline} <span className="text-line-subtle">{value.headlineMuted}</span>
              </p>
              <div className="relative mt-6 grid gap-6 rounded-16 bg-night-card p-4 sm:grid-cols-2 sm:items-center">
                <div>
                  <p className="text-body-3 font-semibold text-fg-inverse">
                    {t('about.values.inProduct')}
                  </p>
                  <p className="mt-3 text-body-3 text-fg-inverse">{value.product}</p>
                </div>
                {metersOf(value, index).length > 0 && (
                  <ul className="flex flex-col gap-3">
                    {metersOf(value, index).map((meter, row) => (
                      <li key={meter.label}>
                        <span className="text-body-4 text-fg-inverse">{meter.label}</span>
                        <ProgressBar
                          value={meter.value}
                          fillClassName={COLUMNS[row % COLUMNS.length]!.color}
                          label={meter.label}
                          className="mt-1.5 h-1"
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </div>
    </section>
  )
}
