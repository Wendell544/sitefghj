import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '@/site/motion/gsap'
import { Reveal, SplitReveal } from '@/site/motion/reveal'
import { Button } from '@/site/ui/Button'
import { ToothLine } from '@/site/ui/ToothLine'
import { InstagramIcon } from '@/components/brand/icons'
import { CLINIC } from '@/lib/clinic'
import { photo } from '@/lib/photos'

const HIGHLIGHTS = [
  'Lentes de contato dental e facetas',
  'Reabilitação estética e restaurações indiretas',
  `Cirurgia ortognática com equipe do ${CLINIC.partnerHospital}`,
]

/** Quem cuida do sorriso: retrato revelado por uma "cortina" (transform) + apresentação. */
export function Doctor({ cta = 'about' }: { cta?: 'about' | 'booking' }) {
  const ref = useRef<HTMLElement>(null)
  const portrait = photo('dr-klefeson')

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const scrollTrigger = { trigger: '[data-portrait]', start: 'top 78%', once: true }
      gsap.fromTo('[data-cover]', { scaleY: 1 }, { scaleY: 0, duration: 1.4, ease: 'expo.inOut', scrollTrigger })
      gsap.fromTo('[data-portrait-inner]', { scale: 1.25 }, { scale: 1, duration: 1.8, ease: 'expo.out', scrollTrigger })
      gsap.fromTo(
        '[data-portrait-inner]',
        { yPercent: -6 },
        { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '[data-portrait]', start: 'top bottom', end: 'bottom top', scrub: true } },
      )
    },
    { scope: ref },
  )

  return (
    <section ref={ref} data-scene="drift" className="relative overflow-hidden bg-navy-950 py-24 text-pearl sm:py-36" aria-labelledby="doutor-titulo">
      <div className="site-container grid items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
        <div data-portrait data-tilt="5" className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-navy-800">
          <div data-portrait-inner className="absolute -inset-y-[8%] inset-x-0">
            {portrait ? (
              <img src={portrait} alt={`${CLINIC.doctor}, ${CLINIC.doctorTitle}`} className="h-full w-full object-cover" loading="lazy" decoding="async" />
            ) : (
              <div className="portrait-art flex h-full w-full flex-col items-center justify-center gap-6 text-center">
                <span data-parallax="0.35" className="block">
                  <ToothLine className="h-20 w-[4.4rem] text-gold" strokeWidth={1.4} />
                </span>
                <span data-parallax="0.16" className="font-display text-[clamp(5rem,14vw,9rem)] italic leading-none text-gold">
                  K
                </span>
                <span data-parallax="0.06" className="label-caps text-[0.62rem] text-pearl/50">
                  {CLINIC.doctorTitle}
                </span>
              </div>
            )}
          </div>
          <div data-cover aria-hidden className="absolute inset-0 origin-top bg-gold" />
        </div>

        <div>
          <Reveal y={16} className="flex items-center gap-4">
            <span aria-hidden className="h-px w-10 bg-gold" />
            <span className="label-caps text-gold">Quem cuida do seu sorriso</span>
          </Reveal>
          <SplitReveal id="doutor-titulo" className="display-l mt-7">
            {CLINIC.doctor}
          </SplitReveal>
          <Reveal y={24} className="mt-8">
            <blockquote className="max-w-xl font-display text-[clamp(1.5rem,2.4vw,2.1rem)] italic leading-snug text-pearl/85">
              “{CLINIC.slogan}”
            </blockquote>
          </Reveal>
          <Reveal stagger={0.08} y={20} className="mt-10 grid gap-4 border-t border-pearl/10 pt-8">
            {HIGHLIGHTS.map((h) => (
              <p key={h} className="flex items-start gap-4 text-pearl/75">
                <span aria-hidden className="mt-[0.65em] h-px w-6 shrink-0 bg-gold" />
                {h}
              </p>
            ))}
          </Reveal>
          <Reveal y={20} stagger={0.08} className="mt-10 flex flex-wrap gap-3">
            {cta === 'about' ? (
              <Button to="/sobre" magnetic>
                Conheça a clínica
              </Button>
            ) : (
              <Button to="/agendamento" magnetic>
                Agendar avaliação
              </Button>
            )}
            <Button href={CLINIC.instagramUrl} variant="outline" icon={<InstagramIcon className="size-4" />} magnetic>
              {`@${CLINIC.instagramHandle}`}
            </Button>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
