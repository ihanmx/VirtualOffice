import { DetailsSection } from '../components/DetailsSection'
import { FeaturePartsSection } from '../components/FeaturePartsSection'
import { FeaturesHero } from '../components/FeaturesHero'

/** Features page — source: docs/ui/01-web/Feature.png. */
export function FeaturesPage() {
  return (
    <>
      <FeaturesHero />
      <FeaturePartsSection />
      <DetailsSection />
    </>
  )
}
