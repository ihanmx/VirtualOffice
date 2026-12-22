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
      <div className="web-container flex flex-col items-center pt-10 pb-14 text-center sm:pt-16 sm:pb-20">
        {badge && (
          <span className="hero-rise-1 mb-4 rounded-full bg-surface-primary px-8 py-2.5 text-body-2 font-semibold text-fg-primary">
            {badge}
          </span>
        )}
        <h1 className="hero-rise-2 max-w-280 text-h3 font-bold text-fg-default sm:text-h2 lg:text-title-2">
          {title}
        </h1>
        <p className="hero-rise-3 mt-4 max-w-185 text-body-1 text-fg-slate sm:mt-6">{subtitle}</p>
        {children}
      </div>
    </section>
  )
}
