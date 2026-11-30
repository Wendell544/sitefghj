import { useSeo } from '@/hooks/useSeo'
import { Hero } from '@/site/home/Hero'
import { Marquee } from '@/site/home/Marquee'
import { Manifesto } from '@/site/home/Manifesto'
import { TreatmentStack } from '@/site/home/TreatmentStack'
import { SmileStory } from '@/site/home/SmileStory'
import { ResultsShowcase } from '@/site/home/ResultsShowcase'
import { Journey } from '@/site/home/Journey'
import { Doctor } from '@/site/home/Doctor'
import { Faq } from '@/site/home/Faq'

/** Página inicial — sequência pensada como uma apresentação: cada seção revela a próxima. */
export default function Home() {
  useSeo('/')
  return (
    <div data-page="/">
      <Hero />
      <Marquee />
      <Manifesto />
      <TreatmentStack />
      <SmileStory />
      <ResultsShowcase />
      <Journey />
      <Doctor />
      <Faq />
    </div>
  )
}
