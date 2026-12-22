import { useTranslation } from 'react-i18next'
import zigzag from '@/assets/website/testimonials-zigzag.png'
import { useTranslatedList } from '@/shared/hooks/useTranslatedList'
import { cn } from '@/shared/utils/cn'
import { SectionHeading } from '../SectionHeading'

interface Testimonial {
  quote: string
  name: string
  role: string
  initials: string
}

/** Avatar colour per card (same order as the locale items). */
const AVATARS = ['bg-brand-from', 'bg-info', 'bg-warning']

/** "What teams that moved to Cirvo say" — 3 quote cards over the gradient zigzag line. */
export function TestimonialsSection() {
  const { t } = useTranslation()
  const items = useTranslatedList<Testimonial>('home.testimonials.items')

  return (
    <section className="overflow-hidden bg-background py-14 sm:py-20 lg:py-24">
      <div className="web-container">
        <SectionHeading
          title={t('home.testimonials.title')}
          subtitle={t('home.testimonials.subtitle')}
        />
        <div className="relative mt-10 lg:mt-14">
          {/* Zigzag line (docs/ui/01-web/VectorZ.png): runs under card 1, over card 2, under card 3. */}
          <img
            src={zigzag}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -start-4 -top-3.5 hidden h-[calc(100%+1.75rem)] w-[calc(100%+2rem)] max-w-none object-fill lg:block rtl:-scale-x-100"
          />
          {/* Column widths follow the zigzag's vertical segments so every card sits evenly inside it. */}
          <ul className="relative grid gap-6 lg:grid-cols-[418fr_404fr_409fr]">
            {items.map((item, index) => (
              <li key={item.name}>
                <figure className="flex h-full flex-col rounded-24 bg-surface p-6 pt-8 lg:pt-16">
                  <span
                    aria-hidden="true"
                    className="h-6 font-brand text-title-2 leading-none font-extrabold text-fg-primary"
                  >
                    ”
                  </span>
                  <blockquote className="mt-4 text-body-2 text-fg-default">{item.quote}</blockquote>
                  <figcaption className="mt-6 flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-full text-body-3 font-semibold text-white',
                        AVATARS[index],
                      )}
                    >
                      {item.initials}
                    </span>
                    <span>
                      <span className="block text-body-1 text-fg-default">{item.name}</span>
                      <span className="block text-body-4 text-fg-slate">{item.role}</span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
