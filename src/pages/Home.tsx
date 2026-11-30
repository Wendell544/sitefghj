import { useSeo } from '@/hooks/useSeo'
import { Hero } from '@/components/home/Hero'
import { Stats } from '@/components/home/Stats'
import { TreatmentExplorer } from '@/components/home/TreatmentExplorer'
import { Marquee } from '@/components/home/Marquee'
import { SmileSimulator } from '@/components/home/SmileSimulator'
import { ResultsPreview } from '@/components/home/ResultsPreview'
import { Experience } from '@/components/home/Experience'
import { Orthognathic } from '@/components/home/Orthognathic'
import { FinalCta } from '@/components/home/FinalCta'

/**
 * Página inicial — cada seção tem uma interação:
 * apresentação de abertura → hero com dente arrastável → números animados →
 * explorador de tratamentos (abas automáticas) → simulador de sorriso →
 * antes/depois arrastável → experiência em rolagem (sticky) → ortognática → chamada final.
 */
export default function Home() {
  useSeo('/')
  return (
    <>
      <Hero />
      <Stats />
      <TreatmentExplorer />
      <Marquee />
      <SmileSimulator />
      <ResultsPreview />
      <Experience />
      <Orthognathic />
      <FinalCta />
    </>
  )
}
