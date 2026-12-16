import { AboutIntro } from '../components/AboutIntro'
import { StorySection } from '../components/StorySection'
import { TeamSection } from '../components/TeamSection'
import { ValuesSection } from '../components/ValuesSection'

/** About page — source: docs/ui/01-web/About Cirvo.png. */
export function AboutPage() {
  return (
    <>
      <AboutIntro />
      <StorySection />
      <ValuesSection />
      <TeamSection />
    </>
  )
}
