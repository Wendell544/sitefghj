import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/site/motion/gsap'
import { Reveal, SplitReveal } from '@/site/motion/reveal'
import { Button } from '@/site/ui/Button'

const STEPS = [
  { title: 'Avaliação', text: 'Conversa sem pressa sobre seus objetivos, exame clínico completo e fotografias do sorriso.' },
  { title: 'Planejamento', text: 'Estudo de forma, cor e proporção para desenhar um plano sob medida — com etapas, prazos e valores claros.' },
  { title: 'Tratamento', text: 'Sessões confortáveis, técnica precisa e materiais de alta performance em cada etapa.' },
  { title: 'Acompanhamento', text: 'Revisões e manutenção para o resultado durar — e você sorrir sem preocupação.' },
]

/** "Como funciona": linha dourada que se preenche com a rolagem; cada etapa acende ao passar. */
export function Journey() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const steps = gsap.utils.toArray<HTMLElement>('[data-step]')
      if (prefersReducedMotion()) {
        steps.forEach((s) => s.classList.add('is-on'))
        return
      }
      gsap.fromTo(
        '[data-line]',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-steps]', start: 'top 62%', end: 'bottom 62%', scrub: 0.4 } },
      )
      // Cada etapa "acende" quando o topo dela passa de 62% da tela (e apaga ao voltar)
      steps.forEach((step) =>
        ScrollTrigger.create({
          trigger: step,
          start: 'top 62%',
          end: 'max',
          onToggle: (self) => step.classList.toggle('is-on', self.isActive),
        }),
      )
    },
    { scope: ref },
  )

  return (
    <section ref={ref} className="relative bg-navy-900 py-24 text-pearl sm:py-36" aria-labelledby="jornada-titulo">
      <div className="site-container grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal y={16} className="flex items-center gap-4">
            <span aria-hidden className="h-px w-10 bg-gold" />
            <span className="label-caps text-gold">Como funciona</span>
          </Reveal>
          <SplitReveal id="jornada-titulo" className="display-l mt-7">
            Sua jornada até o <em className="text-gold">novo sorriso.</em>
          </SplitReveal>
          <Reveal y={24} className="mt-8 max-w-md">
            <p className="text-pearl/65">Transparência em cada passo: você sabe o que vai acontecer, quando e por quê.</p>
            <div className="mt-8">
              <Button to="/agendamento" magnetic>
                Começar pela avaliação
              </Button>
            </div>
          </Reveal>
        </div>

        <ol data-steps className="relative grid gap-14 pl-16 sm:gap-20 sm:pl-24">
          <span aria-hidden className="absolute bottom-2 left-[1.15rem] top-2 w-px bg-pearl/12 sm:left-[1.65rem]" />
          <span aria-hidden data-line className="absolute bottom-2 left-[1.15rem] top-2 w-px origin-top bg-gold sm:left-[1.65rem]" />
          {STEPS.map((step, i) => (
            <li key={step.title} data-step className="journey-step relative">
              <span className="journey-step__dot absolute -left-16 top-0 grid size-[2.35rem] place-items-center rounded-full font-display text-lg sm:-left-24 sm:size-[3.35rem] sm:text-xl">
                {i + 1}
              </span>
              <h3 className="display-m text-[clamp(1.9rem,3.4vw,3rem)]">{step.title}</h3>
              <p className="mt-3 max-w-lg text-pearl/65 sm:text-lg">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
