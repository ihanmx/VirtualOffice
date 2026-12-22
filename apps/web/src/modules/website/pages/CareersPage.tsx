import { buttonVariants } from '@/shared/components/atoms'
import { EmptyPanel } from '@/shared/components/molecules'
import { CtaSection } from '../components/CtaSection'
import { PageIntro } from '../components/PageIntro'
import { SectionHeading } from '../components/SectionHeading'
import { SiteContentPage } from '../components/SiteContentPage'
import { SiteLink } from '../components/SiteLink'
import { careersSchema } from '../schema/site.schema'

/** Careers. No design: built from the website's sections; text from GET /site/careers. */
export function CareersPage() {
  return (
    <SiteContentPage page="careers" schema={careersSchema} skeleton="cards">
      {({ hero, values, openings, cta }) => (
        <>
          <PageIntro badge={hero.badge} title={hero.title} subtitle={hero.text} />

          <section className="bg-surface py-14 sm:py-20">
            <div className="web-container">
              <SectionHeading title={values.title} />
              <ul className="mt-10 grid gap-4 sm:gap-6 lg:grid-cols-3">
                {values.items.map((value) => (
                  <li key={value.title} className="rounded-24 bg-background p-6">
                    <h3 className="text-h6 font-bold text-fg-default">{value.title}</h3>
                    <p className="mt-3 text-body-2 text-fg-slate">{value.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="bg-background py-14 sm:py-20">
            <div className="web-container">
              <SectionHeading title={openings.title} subtitle={openings.text} />
              <div className="mt-10">
                {openings.items.length === 0 ? (
                  <EmptyPanel>{openings.empty}</EmptyPanel>
                ) : (
                  <ul className="flex flex-col gap-3 sm:gap-6">
                    {openings.items.map((role) => (
                      <li
                        key={role.title}
                        className="flex flex-wrap items-center justify-between gap-5 rounded-24 bg-surface p-6 sm:px-10"
                      >
                        <div className="max-w-190">
                          <h3 className="text-h6 font-bold text-fg-default">{role.title}</h3>
                          <p className="mt-2 text-body-3 text-brand-to">
                            {[role.team, role.location, role.type].join(' · ')}
                          </p>
                          <p className="mt-3 text-body-2 text-fg-slate">{role.text}</p>
                        </div>
                        <SiteLink
                          to={role.to}
                          className={buttonVariants({ className: 'px-6 max-sm:w-full' })}
                        >
                          {openings.apply}
                        </SiteLink>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          <CtaSection
            title={cta.title}
            subtitle={cta.text}
            actions={
              <SiteLink to={cta.button.to} className={buttonVariants({ className: 'px-4' })}>
                {cta.button.label}
              </SiteLink>
            }
          />
        </>
      )}
    </SiteContentPage>
  )
}
