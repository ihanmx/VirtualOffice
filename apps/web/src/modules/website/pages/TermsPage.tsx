import { ContactBlock } from '../components/ContactBlock'
import { PageIntro } from '../components/PageIntro'
import { SiteContentPage } from '../components/SiteContentPage'
import { termsSchema } from '../schema/site.schema'

/** Terms of service. No built-in text: legal wording only ever comes from GET /site/terms. */
export function TermsPage() {
  return (
    <SiteContentPage page="terms" schema={termsSchema}>
      {({ hero, sections, contact }) => (
        <>
          <PageIntro badge={hero.badge} title={hero.title} subtitle={hero.text} />
          <section className="bg-surface py-14 sm:py-20">
            <div className="web-container">
              <div className="mx-auto flex max-w-211 flex-col gap-10">
                {sections.map((section) => (
                  <div key={section.title}>
                    <h2 className="text-h6 font-bold text-fg-default">{section.title}</h2>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="mt-4 text-body-2 text-fg-slate">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
              <div className="mt-14">
                <ContactBlock {...contact} />
              </div>
            </div>
          </section>
        </>
      )}
    </SiteContentPage>
  )
}
