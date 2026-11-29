import { useSeo } from '@/hooks/useSeo'
import { Hero } from '@/components/home/Hero'
import { Stats } from '@/components/home/Stats'
import { FeaturedTreatments } from '@/components/home/FeaturedTreatments'
import { Experience } from '@/components/home/Experience'
import { ResultsPreview } from '@/components/home/ResultsPreview'
import { Orthognathic } from '@/components/home/Orthognathic'
import { Marquee } from '@/components/home/Marquee'
import { Testimonials } from '@/components/home/Testimonials'
import { FinalCta } from '@/components/home/FinalCta'

export default function Home() {
  useSeo('/')
  return (
    <>
      <Hero />
      <Stats />
      <FeaturedTreatments />
      <Marquee />
      <ResultsPreview />
      <Experience />
      <Orthognathic />
      <Testimonials />
      <FinalCta />
    </>
  )
}
