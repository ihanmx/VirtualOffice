import { ClientsStrip } from '../components/ClientsStrip'
import { CtaSection } from '../components/CtaSection'
import { FaqSection } from '../components/FaqSection'
import { HeroSection } from '../components/HeroSection'
import { LatenessSection } from '../components/LatenessSection'
import { LearnMoreSection } from '../components/LearnMoreSection'
import { LinksSection } from '../components/LinksSection'
import { PricingSection } from '../components/PricingSection'
import { RecordingsSection } from '../components/RecordingsSection'
import { RolesSection } from '../components/RolesSection'
import { StepsSection } from '../components/StepsSection'
import { TestimonialsSection } from '../components/TestimonialsSection'

/** Home page — source: docs/ui/01-web/Home page.png. */
export function HomePage() {
  return (
    <>
      <HeroSection />
      <ClientsStrip />
      <StepsSection />
      <LatenessSection />
      <RecordingsSection />
      <LinksSection />
      <RolesSection />
      <PricingSection />
      <FaqSection />
      <TestimonialsSection />
      <LearnMoreSection />
      <CtaSection />
    </>
  )
}
