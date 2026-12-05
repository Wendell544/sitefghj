import { useRef, useState } from 'react'
import { gsap, useGSAP, hasFinePointer, prefersReducedMotion, ScrollTrigger } from '@/site/motion/gsap'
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
 * História da transformação: a seção fica fixa na tela enquanto a rolagem conduz o sorriso
 * do "antes" ao "depois" em 4 etapas. Tocar numa etapa leva direto a ela.
 *
 * Quem segura a tela é o CSS (`position: sticky`, ver `.story` em site.css) — o navegador move
 * isso sozinho, sem tremer. O GSAP só acompanha a rolagem (sem "pin"). A arcada 3D de partículas
 * é desenhada pela cena global dentro do espaço reservado `.story-arch`.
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

      const section = ref.current!
      const pin = section.querySelector<HTMLElement>('[data-pin]')!
      // fixa na tela (sticky) ou, em tela muito baixa, rolando normalmente — o CSS decide
      const sticky = () => getComputedStyle(pin).position === 'sticky'

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: () => (sticky() ? 'top top' : 'top 75%'),
          // trecho em que o bloco fica fixo = altura da seção − altura da tela (não depende da barra do navegador)
          end: () => (sticky() ? `+=${Math.max(1, section.offsetHeight - pin.offsetHeight)}` : 'bottom 40%'),
          // computador: a rolagem suave (Lenis) já amacia; celular: um respiro curto
          scrub: hasFinePointer() ? true : 0.35,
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
      // enquanto a seção ocupa a tela (presa e saindo), o botão do WhatsApp (celular) sai da frente do texto
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        onToggle: (self) => document.documentElement.classList.toggle('stage-active', self.isActive && sticky()),
      })
      return () => document.documentElement.classList.remove('stage-active')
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
    <section ref={ref} data-scene="arch" className="story bg-navy-950 text-pearl" aria-labelledby="transformacao-titulo">
      <div data-pin className="story__pin">
        <div aria-hidden className="story-glow pointer-events-none absolute inset-0" />
        <div data-scene-content className="story__grid site-container">
          <div>
            <p className="flex items-center gap-4">
              <span aria-hidden className="h-px w-10 bg-gold" />
              <span className="label-caps text-gold">Transformação</span>
            </p>
            <h2 id="transformacao-titulo" className="display-m mt-4 sm:mt-7">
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
                    <span className="story-step__body">
                      <span className="story-step__text">
                        <span className="block pl-9 pt-2 text-sm leading-relaxed text-pearl/65">{step.text}</span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          {/* coluna do sorriso: ilustração (sem 3D) ou arcada de porcelana 3D (a cena desenha dentro do
              espaço reservado, que também recebe os gestos: arrastar gira, tocar faz uma onda) e andamento */}
          <div data-scene-anchor="smile" className="story__stage">
            <SmileMorph className="story__smile" />
            <div data-scene-anchor="arch" data-cursor="Arraste" aria-hidden className="story-arch" />
            <div className="story__meter">
              <div className="flex items-center justify-between text-[0.62rem]">
                <span className="label-caps text-pearl/50">Antes</span>
                <span className="label-caps text-gold">Depois</span>
              </div>
              <div className="relative mt-3 h-px bg-pearl/15">
                <div ref={barRef} className="absolute inset-0 origin-left bg-gold" style={{ transform: 'scaleX(0)' }} />
              </div>
              <div className="mt-4 lg:hidden">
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
                <p className="mt-3 font-display text-2xl">
                  <span className="label-caps mr-3 align-middle text-[0.62rem] text-gold">0{active + 1}</span>
                  {STEPS[active].name}
                </p>
                <p className="mt-1.5 min-h-[3lh] text-sm leading-relaxed text-pearl/65">{STEPS[active].text}</p>
              </div>
              <p className="mt-3 text-center text-[0.68rem] leading-snug text-pearl/40 sm:text-xs lg:mt-6">Ilustração do processo — cada plano de tratamento é individual.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
