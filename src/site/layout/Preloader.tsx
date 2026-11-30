import { useEffect, useEffectEvent, useRef } from 'react'
import { TOOTH_PATH } from '@/components/brand/ToothMark'
import { gsap, haptic } from '@/site/motion/gsap'
import { CLINIC } from '@/lib/clinic'

export const INTRO_KEY = 'dental-clin-intro-v2'

type Props = {
  /** Tudo o que precisa estar pronto antes de abrir (fontes, dente 3D) */
  ready: Promise<unknown>
  /** A cortina começou a subir: hora das animações do topo da página */
  onReveal: () => void
  /** A apresentação terminou e pode ser removida */
  onDone: () => void
}

/**
 * Apresentação de abertura (1ª visita da sessão, só na página inicial):
 * contador 0 → 100, dente desenhado em traço dourado, letras da marca subindo
 * e uma cortina que revela o site. Pode ser pulada (botão, clique, Esc/Enter/Espaço).
 */
export function Preloader({ ready, onReveal, onDone }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const exiting = useRef(false)
  const reveal = useEffectEvent(() => onReveal())
  const done = useEffectEvent(() => onDone())

  useEffect(() => {
    const root = rootRef.current!
    const q = gsap.utils.selector(root)
    const counter = q('[data-counter]')[0] as HTMLElement
    const path = root.querySelector<SVGPathElement>('[data-path]')!
    const length = path.getTotalLength()
    const progress = { value: 0 }
    const render = () => {
      counter.textContent = String(Math.round(progress.value * 100)).padStart(3, '0')
    }
    try {
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* navegação privada */
    }

    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
    gsap.set(q('[data-char]'), { yPercent: 115 })
    gsap.set(q('[data-fade]'), { opacity: 0, y: 12 })

    const intro = gsap
      .timeline()
      .to(path, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut' }, 0)
      .to(q('[data-fill]'), { opacity: 1, duration: 0.8, ease: 'power2.out' }, 1.1)
      .to(q('[data-char]'), { yPercent: 0, duration: 1.1, stagger: 0.045, ease: 'expo.out' }, 0.35)
      .to(q('[data-fade]'), { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.8)
    // Barra/contador: até 90% no ritmo da animação; o resto só quando tudo estiver pronto
    const loading = gsap.to(progress, { value: 0.9, duration: 1.7, ease: 'power2.inOut', onUpdate: render })
    gsap.set(q('[data-bar]'), { scaleX: 0 })
    const bar = gsap.to(q('[data-bar]'), { scaleX: 0.9, duration: 1.7, ease: 'power2.inOut' })

    const exit = (quick = false) => {
      if (exiting.current) return
      exiting.current = true
      intro.progress(1)
      loading.kill()
      bar.kill()
      gsap
        .timeline({ onComplete: done })
        .to(progress, { value: 1, duration: quick ? 0.2 : 0.45, ease: 'power2.out', onUpdate: render }, 0)
        .to(q('[data-bar]'), { scaleX: 1, duration: quick ? 0.2 : 0.45, ease: 'power2.out' }, 0)
        .to(q('[data-brand]'), { y: -36, opacity: 0, duration: 0.6, ease: 'power3.in' }, quick ? 0.05 : 0.4)
        .to(q('[data-fade], [data-counter]'), { opacity: 0, duration: 0.4, ease: 'power2.in' }, quick ? 0.05 : 0.4)
        .add(() => reveal(), quick ? 0.35 : 0.75)
        .to(root, { yPercent: -100, duration: 1.15, ease: 'power4.inOut' }, quick ? 0.3 : 0.7)
    }

    // Espera fontes + dente 3D (com limite) e o tempo mínimo da animação
    let cancelled = false
    const minTime = new Promise((r) => setTimeout(r, 1900))
    const timeout = new Promise((r) => setTimeout(r, 4500))
    void Promise.race([Promise.all([ready.catch(() => undefined), minTime]), timeout]).then(() => {
      if (!cancelled) exit()
    })

    const skip = () => {
      haptic(8)
      exit(true)
    }
    const onKey = (e: KeyboardEvent) => {
      if (['Escape', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        skip()
      }
    }
    root.addEventListener('click', skip)
    window.addEventListener('keydown', onKey)
    q<HTMLButtonElement>('[data-skip]')[0]?.focus({ preventScroll: true })
    return () => {
      cancelled = true
      root.removeEventListener('click', skip)
      window.removeEventListener('keydown', onKey)
      intro.kill()
      loading.kill()
      bar.kill()
    }
  }, [ready])

  const word = (text: string, className?: string) =>
    Array.from(text).map((ch, i) => (
      <span key={i} data-char className={`inline-block ${className ?? ''}`}>
        {ch}
      </span>
    ))

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] flex cursor-pointer flex-col bg-navy-900 text-pearl"
      role="dialog"
      aria-label="Apresentação Dental Clin"
    >
      <div aria-hidden className="preloader-glow absolute inset-0" />
      <div className="relative flex flex-1 flex-col items-center justify-center px-6 text-center" data-brand>
        <svg viewBox="0 0 64 72" className="h-16 w-14 sm:h-20 sm:w-[4.4rem]" fill="none" aria-hidden>
          <path data-fill d={TOOTH_PATH} fill="rgb(201 168 106 / 0.14)" style={{ opacity: 0 }} />
          <path data-path d={TOOTH_PATH} stroke="#C9A86A" strokeWidth={1.6} strokeLinejoin="round" />
        </svg>
        <p className="mt-6 overflow-hidden pb-[0.12em] font-display text-[clamp(3rem,11vw,6.5rem)] font-medium leading-none tracking-[-0.02em]">
          {word('Dental')}
          <em className="text-gold">{word('Clin')}</em>
        </p>
        <p data-fade className="label-caps mt-5 text-[0.62rem] text-gold sm:text-[0.7rem]">
          Clínica Odontológica · {CLINIC.city}
        </p>
      </div>

      <div className="site-container relative flex items-end justify-between gap-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <span data-counter className="font-display text-[clamp(3.4rem,9vw,7rem)] font-light leading-none text-pearl/90 tabular-nums lining-nums">
          000
        </span>
        <button
          type="button"
          data-skip
          data-fade
          className="label-caps mb-3 rounded-full border border-pearl/20 px-5 py-3 text-[0.66rem] text-pearl/80 transition-colors hover:border-gold hover:text-gold"
        >
          Pular
        </button>
      </div>
      <div className="relative h-px w-full bg-pearl/10">
        <div data-bar className="absolute inset-0 origin-left bg-gold" />
      </div>
    </div>
  )
}
