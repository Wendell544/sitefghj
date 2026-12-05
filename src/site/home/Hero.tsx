import { useRef, useState } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '@/site/motion/gsap'
import { Counter, Reveal, SplitReveal } from '@/site/motion/reveal'
import { HeroTooth } from '@/site/scene/HeroTooth'
import { useLive } from '@/site/motion/live'
import { Button } from '@/site/ui/Button'
import { WhatsAppIcon } from '@/components/brand/icons'
import { CLINIC } from '@/lib/clinic'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'

/**
 * Topo da página inicial: título gigante que sobe palavra a palavra e o dente de cristal
 * (desenhado pela cena 3D global, arraste para girar). Ao rolar, o texto sobe mais rápido
 * e esmaece (parallax) enquanto o dente gira e se desfaz em partículas.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const [touched, setTouched] = useState(false)
  useLive(ref)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const trigger = { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('[data-hero-copy]', { yPercent: -22, opacity: 0.15, ease: 'none', scrollTrigger: trigger })
    },
    { scope: ref },
  )

  return (
    <section
      ref={ref}
      data-scene="hero"
      className="relative isolate overflow-hidden bg-navy-900 text-pearl"
      aria-labelledby="hero-title"
      onPointerDown={() => !touched && setTouched(true)}
    >
      <div aria-hidden className="hero-bg pointer-events-none absolute inset-0 -z-10" />

      <div className="site-container grid min-h-svh grid-rows-[1fr_auto] pb-8 pt-24 sm:pt-32 lg:pb-10 lg:pt-28">
        <div className="hero-grid relative">
          <div data-hero-copy className="relative z-10 [grid-area:top] lg:self-end">
            <Reveal trigger="enter" y={16} delay={0.05} className="flex items-center gap-4">
              <span aria-hidden className="h-px w-10 bg-gold" />
              <span className="label-caps text-[0.62rem] text-gold sm:text-[0.7rem]">
                <span className="max-sm:hidden">Clínica Odontológica · </span>
                {CLINIC.cityState}
              </span>
            </Reveal>

            <SplitReveal as="h1" id="hero-title" trigger="enter" delay={0.12} className="hero-title mt-5 sm:mt-8">
              Seu novo sorriso, esculpido com <em className="text-gold">excelência.</em>
            </SplitReveal>
          </div>

          <div
            data-hero-stage
            className="relative -mx-[var(--site-pad)] h-[34svh] max-h-[24rem] min-h-[14.5rem] [grid-area:stage] sm:h-[44svh] lg:mx-0 lg:h-[min(72svh,50rem)] lg:max-h-none"
          >
            <HeroTooth className="absolute inset-0" />
            <p
              aria-hidden
              className="hero-hint label-caps pointer-events-none absolute bottom-[4%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-pearl/15 bg-navy-900/75 px-4 py-2 text-[0.58rem] text-pearl/70 transition-opacity duration-700 lg:bottom-[9%]"
              style={{ opacity: touched ? 0 : 1 }}
            >
              ↔ Arraste para girar
            </p>
          </div>

          <div data-hero-copy className="relative z-10 [grid-area:bottom] lg:self-start">
            <Reveal trigger="enter" delay={0.55} y={24} className="max-w-xl lg:mt-9">
              <p className="text-[0.98rem] leading-relaxed text-pearl/70 sm:text-lg">
                Lentes de contato dental, facetas, clareamento e reabilitações planejadas nos mínimos detalhes pelo{' '}
                <strong className="font-semibold text-pearl">{CLINIC.doctor}</strong>.
              </p>
            </Reveal>

            <Reveal trigger="enter" delay={0.7} y={24} stagger={0.08} className="mt-6 flex flex-wrap gap-3 sm:mt-10">
              <Button to="/agendamento" size="lg" magnetic>
                Agendar avaliação
              </Button>
              <Button href={clinicWhatsAppUrl()} variant="outline" size="lg" icon={<WhatsAppIcon className="size-4" />} magnetic>
                WhatsApp
              </Button>
            </Reveal>
          </div>
        </div>

        <Reveal
          trigger="enter"
          delay={0.9}
          y={16}
          className="mt-12 flex flex-wrap items-end justify-between gap-6 border-t border-pearl/10 pt-6 text-sm text-pearl/60"
        >
          <dl className="flex flex-wrap gap-x-10 gap-y-3">
            <div>
              <dt className="sr-only">Casos publicados</dt>
              <dd>
                <Counter value={CLINIC.stats.cases} suffix="+" trigger="enter" delay={0.9} duration={2.4} className="font-display text-2xl text-pearl" /> casos publicados
              </dd>
            </div>
            <div>
              <dt className="sr-only">Seguidores</dt>
              <dd>
                <Counter value={Math.floor(CLINIC.stats.followers / 100) * 100} suffix="+" trigger="enter" delay={1} duration={2.6} className="font-display text-2xl text-pearl" />{' '}
                seguidores
              </dd>
            </div>
            <div>
              <dt className="sr-only">Atendimento</dt>
              <dd>
                <span className="font-display text-2xl text-pearl">Seg–Sáb</span> atendimento
              </dd>
            </div>
          </dl>
          <span className="hidden items-center gap-3 sm:inline-flex" aria-hidden>
            <span className="label-caps text-[0.6rem] text-pearl/50">Role</span>
            <span className="scroll-cue" />
          </span>
        </Reveal>
      </div>
    </section>
  )
}
