import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '@/site/motion/gsap'
import { Reveal, SplitReveal } from '@/site/motion/reveal'
import { SiteLink } from '@/site/motion/PageTransition'
import { Button } from '@/site/ui/Button'
import { TreatmentArt } from '@/site/ui/TreatmentArt'
import { TREATMENTS } from '@/data/treatments'

const FEATURED = ['lentes-de-contato-dental', 'facetas-em-resina', 'clareamento-dental', 'ortodontia', 'implantes-dentarios']
const ITEMS = FEATURED.map((slug) => TREATMENTS.find((t) => t.slug === slug)!).filter(Boolean)

/**
 * Tratamentos em cartões empilhados: cada cartão "gruda" no topo (sticky) e,
 * quando o próximo sobe por cima, o anterior encolhe e escurece (scrub — só transform/opacity).
 */
export function TreatmentStack() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const cards = gsap.utils.toArray<HTMLElement>('[data-card]')
      cards.forEach((card, i) => {
        const next = cards[i + 1]
        if (!next) return
        const scrollTrigger = { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true }
        gsap.to(card.querySelector('[data-card-inner]'), { scale: 0.9, yPercent: -2, ease: 'none', scrollTrigger })
        gsap.to(card.querySelector('[data-card-shade]'), { opacity: 0.65, ease: 'none', scrollTrigger })
      })
    },
    { scope: ref },
  )

  return (
    <section ref={ref} data-scene="field" className="relative bg-navy-900 pb-24 pt-28 text-pearl sm:pb-36 sm:pt-40" aria-labelledby="tratamentos-titulo">
      <div className="site-container">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <Reveal y={16} className="flex items-center gap-4">
              <span aria-hidden className="h-px w-10 bg-gold" />
              <span className="label-caps text-gold">Tratamentos</span>
            </Reveal>
            <SplitReveal id="tratamentos-titulo" className="display-l mt-7">
              Cuidado para cada <em className="text-gold">detalhe</em> do seu sorriso.
            </SplitReveal>
          </div>
          <Reveal y={24} className="max-w-md lg:justify-self-end">
            <p className="text-pearl/65">
              Da prevenção às lentes de porcelana: cada tratamento começa com avaliação cuidadosa e um plano feito para o seu rosto.
            </p>
            <SiteLink to="/tratamentos" className="link-u mt-5 inline-flex items-center gap-2 font-semibold text-gold-light">
              Ver os {TREATMENTS.length} tratamentos →
            </SiteLink>
          </Reveal>
        </div>

        <div className="mt-16 sm:mt-24">
          {ITEMS.map((t, i) => (
            <div key={t.slug} data-card className="sticky pb-6 sm:pb-10" style={{ top: `calc(5.5rem + ${i * 0.9}rem)` }}>
              <article
                data-card-inner
                data-tilt="3"
                className="relative grid origin-top overflow-hidden rounded-[1.75rem] border border-pearl/10 bg-navy-800 sm:rounded-[2.25rem] lg:min-h-[min(72svh,40rem)] lg:grid-cols-[1.1fr_0.9fr]"
              >
                <div className="relative z-10 flex flex-col p-7 sm:p-12 lg:p-14">
                  <div className="flex items-center justify-between gap-4">
                    <span className="label-caps text-gold">
                      {String(i + 1).padStart(2, '0')} <span className="text-pearl/35">/ {String(ITEMS.length).padStart(2, '0')}</span>
                    </span>
                    <t.icon className="size-5 text-gold/80 max-lg:hidden" strokeWidth={1.5} aria-hidden />
                  </div>
                  <h3 className="display-m mt-6 sm:mt-12">{t.name}</h3>
                  <p className="mt-4 max-w-lg text-[0.95rem] text-pearl/65 sm:mt-5 sm:text-lg">{t.short}</p>
                  <ul className="mt-7 hidden gap-2.5 text-sm text-pearl/80 sm:grid sm:grid-cols-2 sm:gap-x-6">
                    {t.benefits.slice(0, 4).map((b) => (
                      <li key={b} className="flex gap-3">
                        <span aria-hidden className="mt-[0.6em] h-px w-4 shrink-0 bg-gold" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-7 flex flex-wrap gap-3 sm:mt-9 lg:mt-auto lg:pt-10">
                    <Button to={`/agendamento?tratamento=${t.slug}`} magnetic>
                      Agendar
                    </Button>
                    <Button to={`/tratamentos#${t.slug}`} variant="outline" magnetic>
                      Saiba mais
                    </Button>
                  </div>
                </div>
                <div className="grid place-items-center border-pearl/10 max-lg:absolute max-lg:right-3 max-lg:top-2 max-lg:size-[4.6rem] sm:max-lg:right-6 sm:max-lg:top-4 sm:max-lg:size-28 lg:relative lg:border-l lg:bg-navy-900/60 lg:p-8">
                  <div data-parallax="0.12" className="grid w-full place-items-center">
                    <TreatmentArt slug={t.slug} className="lg:max-w-[22rem]" />
                  </div>
                </div>
                <div data-card-shade aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-navy-950 opacity-0" />
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
