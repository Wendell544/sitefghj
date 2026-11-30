import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/site/motion/gsap'

const WORDS = ['Lentes de contato dental', 'Facetas em resina', 'Clareamento', 'Implantes', 'Ortodontia', 'Restaurações']

function Sparkle() {
  return (
    <svg viewBox="0 0 24 24" className="mx-[0.35em] inline-block size-[0.42em] shrink-0 text-gold" aria-hidden>
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" fill="currentColor" />
    </svg>
  )
}

/**
 * Letreiro infinito que acelera e inverte o sentido conforme a velocidade da rolagem.
 * Só roda enquanto está visível; move apenas `transform` de uma faixa já rasterizada.
 */
export function Marquee() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const track = ref.current!.querySelector<HTMLElement>('.marquee__track')!
      if (prefersReducedMotion()) return
      let x = 0
      let direction = -1
      let boost = 0
      let half = track.scrollWidth / 2
      const setX = gsap.quickSetter(track, 'x', 'px')
      const setSkew = gsap.quickSetter(track, 'skewX', 'deg')
      let skew = 0

      const tick = (_t: number, deltaMs: number) => {
        const dt = Math.min(deltaMs, 50) / 1000
        boost *= Math.pow(0.04, dt) // a velocidade extra se dissipa em ~1 s
        x += direction * (70 + boost) * dt
        if (x <= -half) x += half
        if (x > 0) x -= half
        setX(x)
        skew += (Math.max(-7, Math.min(7, -direction * boost * 0.012)) - skew) * Math.min(1, dt * 8)
        setSkew(skew)
      }

      ScrollTrigger.create({
        trigger: ref.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
        onUpdate: (self) => {
          direction = self.direction === 1 ? -1 : 1
          boost = Math.min(900, Math.abs(self.getVelocity()) * 0.35)
        },
        onRefresh: () => {
          half = track.scrollWidth / 2
        },
      })
      return () => gsap.ticker.remove(tick)
    },
    { scope: ref },
  )

  const row = (
    <>
      {WORDS.map((word, i) => (
        <span key={word} className="inline-flex items-center">
          <span className={i % 2 ? 'marquee-outline italic' : undefined}>{word}</span>
          <Sparkle />
        </span>
      ))}
    </>
  )

  return (
    <section ref={ref} aria-label="Tratamentos" className="marquee relative overflow-hidden border-y border-pearl/10 bg-navy-900 py-7 text-pearl sm:py-10">
      <div className="marquee__track whitespace-nowrap font-display text-[clamp(2.6rem,7.5vw,7rem)] leading-none tracking-[-0.02em]">
        <span className="inline-flex items-center">{row}</span>
        <span className="inline-flex items-center" aria-hidden>
          {row}
        </span>
      </div>
    </section>
  )
}
