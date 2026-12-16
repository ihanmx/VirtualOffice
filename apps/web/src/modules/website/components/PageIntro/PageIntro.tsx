import type { ReactNode } from 'react'
import '../../styles/motion.css'

export interface PageIntroProps {
  badge?: string
  title: string
  subtitle: string
  /** Content under the subtitle (image, stats…); give it `hero-rise-4/5` to join the slide-up. */
  children?: ReactNode
}

/** Website page intro: badge, title and subtitle slide up on first render (staggered). */
export function PageIntro({ badge, title, subtitle, children }: PageIntroProps) {
  return (
    <section className="bg-web-hero">
      <div className="mx-auto flex max-w-320 flex-col items-center px-6 pt-16 pb-20 text-center xl:px-0">
        {badge && (
          <span className="hero-rise-1 mb-4 rounded-full bg-surface-primary px-8 py-2.5 text-body-2 font-semibold text-fg-primary">
            {badge}
          </span>
        )}
        <h1 className="hero-rise-2 max-w-280 text-h2 font-bold text-fg-default lg:text-title-2">
          {title}
        </h1>
        <p className="hero-rise-3 mt-6 max-w-185 text-body-1 text-fg-slate">{subtitle}</p>
        {children}
      </div>
    </section>
  )
}
