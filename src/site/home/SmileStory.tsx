import { useRef, useState } from 'react'
import { gsap, useGSAP, prefersReducedMotion, type ScrollTrigger } from '@/site/motion/gsap'
import { useSmoothScroll } from '@/site/motion/SmoothScroll'
import { BEFORE, SmileMorph } from '@/site/ui/SmileMorph'
import { cn } from '@/lib/utils'

const STEPS = [
  { name: 'Clareamento', text: 'As manchas acumuladas saem e o esmalte recupera a luminosidade natural.' },
  { name: 'Alinhamento', text: 'A ortodontia coloca cada dente no lugar, equilibrando mordida e estética.' },
  { name: 'Forma e proporção', text: 'Lentes e facetas fecham espaços e reconstroem as bordas desgastadas.' },
  { name: 'Brilho natural', text: 'Acabamento e polimento entregam um sorriso harmônico — com brilho de verdade.' },
]
/** Em que ponto (0–1) da rolagem cada etapa começa */
const STARTS = [0, 0.27, 0.51, 0.75]

/**
 * História da transformação: a seção fica fixa enquanto a rolagem conduz o sorriso
 * do "antes" ao "depois" em 4 etapas. Tocar numa etapa leva direto a ela.
 */
export function SmileStory() {
  const ref = useRef<HTMLElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<ScrollTrigger | null>(null)
  const activeRef = useRef(0)
  const [active, setActive] = useState(0)
  const scroll = useSmoothScroll()

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref)
      const teeth = q('[data-tooth]')
      const stains = q('[data-stain]')
      const gloss = q('[data-gloss]')
      const sparks = q('[data-spark]')
      const sweep = q('[data-sweep]')

      if (prefersReducedMotion()) {
        // sem movimento: mostra o resultado final
        gsap.set(gloss, { opacity: 0.8 })
        gsap.set(sparks, { opacity: 1 })
        return
      }

      teeth.forEach((el, i) =>
        gsap.set(el, {
          rotation: BEFORE.rotate[i],
          x: BEFORE.x[i],
          y: BEFORE.y[i],
          scaleY: BEFORE.scaleY[i],
          transformOrigin: '50% 0%',
        }),
      )
      gsap.set(stains, { opacity: 0.6 })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: ref.current,
          pin: ref.current!.querySelector('[data-pin]'),
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 2.6)}`,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate(self) {
            barRef.current!.style.transform = `scaleX(${self.progress})`
            const index = STARTS.reduce((acc, start, i) => (self.progress >= start ? i : acc), 0)
            if (index !== activeRef.current) {
              activeRef.current = index
              setActive(index)
            }
          },
        },
      })
      tl.to(stains, { opacity: 0, duration: 0.2, stagger: 0.005 }, 0.04)
        .to(teeth, { rotation: 0, y: 0, duration: 0.2, stagger: 0.008 }, 0.28)
        .to(teeth, { x: 0, scaleY: 1, duration: 0.2, stagger: 0.008 }, 0.52)
        .to(gloss, { opacity: 0.85, duration: 0.1, stagger: 0.008 }, 0.76)
        .fromTo(sweep, { x: 0, opacity: 0.85 }, { x: 1050, duration: 0.14 }, 0.78)
        .fromTo(sparks, { opacity: 0, scale: 0, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.06, stagger: 0.025, ease: 'back.out(2)' }, 0.86)
        .to({}, { duration: 0.06 })
      triggerRef.current = tl.scrollTrigger ?? null
    },
    { scope: ref },
  )

  const goToStep = (i: number) => {
    const st = triggerRef.current
    if (!st) return
    const target = st.start + (st.end - st.start) * Math.min(0.99, STARTS[i] + 0.13)
    scroll.scrollTo(target, { duration: 1.4 })
  }

  return (
    <section ref={ref} data-scene="arch" className="relative bg-navy-950 text-pearl" aria-labelledby="transformacao-titulo">
      <div data-pin className="relative flex h-svh flex-col overflow-hidden">
        <div aria-hidden className="story-glow pointer-events-none absolute inset-0" />
        <div
          data-scene-content
          className="site-container relative grid flex-1 content-center gap-8 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16"
        >
          <div>
            <p className="flex items-center gap-4">
              <span aria-hidden className="h-px w-10 bg-gold" />
              <span className="label-caps text-gold">Transformação</span>
            </p>
            <h2 id="transformacao-titulo" className="display-m mt-5 sm:mt-7">
              Do primeiro olhar ao <em className="text-gold">sorriso final.</em>
            </h2>

            {/* Etapas: lista no computador, indicador compacto no celular */}
            <ol className="mt-10 hidden gap-1 lg:grid">
              {STEPS.map((step, i) => (
                <li key={step.name}>
                  <button
                    type="button"
                    onClick={() => goToStep(i)}
                    aria-current={active === i ? 'step' : undefined}
                    className={cn('story-step group w-full rounded-2xl px-5 py-4 text-left', active === i && 'is-active')}
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="label-caps text-[0.62rem] text-gold">0{i + 1}</span>
                      <span className="font-display text-2xl">{step.name}</span>
                    </span>
                    <span className="story-step__text block pl-9 text-sm leading-relaxed text-pearl/65">{step.text}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          {/* a arcada 3D de partículas se posiciona pelo eixo desta coluna, no espaço livre */}
          <div data-scene-anchor="smile">
            <SmileMorph className="mx-auto max-w-[46rem]" />
            <div className="mx-auto mt-8 max-w-[38rem]">
              <div className="flex items-center justify-between text-[0.62rem]">
                <span className="label-caps text-pearl/50">Antes</span>
                <span className="label-caps text-gold">Depois</span>
              </div>
              <div className="relative mt-3 h-px bg-pearl/15">
                <div ref={barRef} className="absolute inset-0 origin-left bg-gold" style={{ transform: 'scaleX(0)' }} />
              </div>
              <div className="mt-6 lg:hidden">
                <div className="flex gap-2" role="tablist" aria-label="Etapas">
                  {STEPS.map((step, i) => (
                    <button
                      key={step.name}
                      type="button"
                      role="tab"
                      aria-selected={active === i}
                      aria-label={step.name}
                      onClick={() => goToStep(i)}
                      className={cn('h-1 flex-1 rounded-full transition-colors duration-500', i <= active ? 'bg-gold' : 'bg-pearl/15')}
                    />
                  ))}
                </div>
                <p className="mt-5 font-display text-2xl">
                  <span className="label-caps mr-3 align-middle text-[0.62rem] text-gold">0{active + 1}</span>
                  {STEPS[active].name}
                </p>
                <p className="mt-2 min-h-[3lh] text-sm leading-relaxed text-pearl/65">{STEPS[active].text}</p>
              </div>
            </div>
            <p className="mt-6 text-center text-xs text-pearl/40">Ilustração do processo — cada plano de tratamento é individual.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
