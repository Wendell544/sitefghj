import { Link } from 'react-router'
import { ArrowRight, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { InstagramIcon } from '@/components/brand/icons'
import { Reveal } from '@/components/effects/Reveal'
import { Eyebrow, GoldItalic } from '@/components/layout/SectionHeading'
import { ResultCompare } from '@/components/ResultCompare'
import { RESULT_CASES } from '@/data/results'
import { CLINIC } from '@/lib/clinic'

const POINTS = ['Planejamento individual e previsível', 'Resultados naturais e harmônicos', 'Materiais de alta performance']

export function ResultsPreview() {
  return (
    <section className="relative overflow-x-clip py-24 sm:py-32">
      <div className="container-lux grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <Reveal className="flex flex-col items-start">
          <Eyebrow>Antes e depois</Eyebrow>
          <h2 className="mt-5 text-balance text-[2.45rem] font-medium leading-[1.04] text-pearl sm:text-5xl lg:text-[3.6rem]">
            Transformações que <GoldItalic>falam por si</GoldItalic>
          </h2>
          <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-muted-foreground sm:text-lg">
            Arraste o divisor e compare. Cada sorriso é desenhado respeitando o rosto, a personalidade e os desejos de
            quem vai usá-lo todos os dias.
          </p>
          <ul className="mt-7 grid gap-3">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[15px] text-pearl/85">
                <span className="grid size-6 place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                  <Check className="size-3.5" />
                </span>
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/resultados">
                Ver resultados <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <a href={CLINIC.instagramUrl} target="_blank" rel="noopener noreferrer">
                <InstagramIcon className="size-[18px] text-gold" />
                +{CLINIC.stats.cases} casos no Instagram
              </a>
            </Button>
          </div>
        </Reveal>

        <Reveal delay={0.15} className="relative">
          <div aria-hidden className="absolute -inset-6 rounded-[2.5rem] bg-gold/10 blur-3xl" />
          <div className="border-gold-gradient relative rounded-[2rem] bg-navy-800/50 p-2.5 sm:p-3">
            <ResultCompare item={RESULT_CASES[0]} className="[&>div]:rounded-[1.5rem]" />
          </div>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            {RESULT_CASES[0].title} · {RESULT_CASES[0].description}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
