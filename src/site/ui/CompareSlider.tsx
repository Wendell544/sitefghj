import { useRef, type ReactNode } from 'react'
import { gsap, ScrollTrigger, useGSAP, haptic, prefersReducedMotion } from '@/site/motion/gsap'
import { cn } from '@/lib/utils'

type Props = {
  before: ReactNode
  after: ReactNode
  label: string
  className?: string
  /** Faz uma demonstração (vai e volta) na primeira vez que aparece */
  hint?: boolean
}

/**
 * Comparador antes/depois. O "depois" é revelado movendo DUAS camadas com transform
 * (a janela vai para a direita e o conteúdo, para a esquerda) — nada de clip-path
 * ou largura animada, então arrastar não repinta a imagem.
 */
export function CompareSlider({ before, after, label, className, hint = true }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current!
      const win = root.querySelector<HTMLElement>('[data-window]')!
      const inner = root.querySelector<HTMLElement>('[data-inner]')!
      const handle = root.querySelector<HTMLElement>('[data-handle]')!
      const state = { p: 0.5 }
      let width = root.clientWidth
      let touched = false

      const apply = () => {
        const x = state.p * width
        win.style.transform = `translate3d(${x}px,0,0)`
        inner.style.transform = `translate3d(${-x}px,0,0)`
        handle.style.transform = `translate3d(${x}px,0,0)`
        root.setAttribute('aria-valuenow', String(Math.round(state.p * 100)))
      }
      const set = (p: number) => {
        state.p = Math.max(0, Math.min(1, p))
        apply()
      }
      apply()

      const ro = new ResizeObserver(() => {
        width = root.clientWidth
        apply()
      })
      ro.observe(root)

      let dragging = false
      let rect: DOMRect
      const onDown = contextSafe!((e: PointerEvent) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return
        touched = true
        gsap.killTweensOf(state)
        dragging = true
        rect = root.getBoundingClientRect()
        root.setPointerCapture(e.pointerId)
        set((e.clientX - rect.left) / rect.width)
        haptic(6)
      })
      const onMove = (e: PointerEvent) => {
        if (dragging) set((e.clientX - rect.left) / rect.width)
      }
      const onUp = () => {
        dragging = false
      }
      const onKey = contextSafe!((e: KeyboardEvent) => {
        const step = e.shiftKey ? 0.1 : 0.04
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          touched = true
          gsap.to(state, { p: Math.max(0, Math.min(1, state.p + (e.key === 'ArrowLeft' ? -step : step))), duration: 0.35, ease: 'power3.out', onUpdate: apply })
        }
      })
      root.addEventListener('pointerdown', onDown)
      root.addEventListener('pointermove', onMove)
      root.addEventListener('pointerup', onUp)
      root.addEventListener('pointercancel', onUp)
      root.addEventListener('keydown', onKey)

      // Demonstração: na 1ª vez que aparece, a linha passeia para mostrar que dá para arrastar
      if (hint && !prefersReducedMotion()) {
        ScrollTrigger.create({
          trigger: root,
          start: 'top 70%',
          once: true,
          onEnter: () => {
            if (touched) return
            gsap
              .timeline({ onUpdate: apply })
              .to(state, { p: 0.22, duration: 0.9, ease: 'power3.inOut' })
              .to(state, { p: 0.78, duration: 1.2, ease: 'power3.inOut' })
              .to(state, { p: 0.5, duration: 0.9, ease: 'power3.inOut' })
          },
        })
      }
      return () => {
        ro.disconnect()
        root.removeEventListener('pointerdown', onDown)
        root.removeEventListener('pointermove', onMove)
        root.removeEventListener('pointerup', onUp)
        root.removeEventListener('pointercancel', onUp)
        root.removeEventListener('keydown', onKey)
      }
    },
    { scope: ref },
  )

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={50}
      aria-valuetext="Arraste para comparar antes e depois"
      data-cursor="Arraste"
      className={cn('compare relative overflow-hidden rounded-[1.5rem] bg-navy-950 outline-offset-4', className)}
    >
      <div className="absolute inset-0">{before}</div>
      <div data-window className="absolute inset-0 overflow-hidden">
        <div data-inner className="absolute inset-0">
          {after}
        </div>
      </div>
      <span className="label-caps pointer-events-none absolute left-4 top-4 rounded-full bg-navy-950/75 px-3 py-1.5 text-[0.58rem] text-pearl/80">Antes</span>
      <span className="label-caps pointer-events-none absolute right-4 top-4 rounded-full bg-gold px-3 py-1.5 text-[0.58rem] text-navy-900">Depois</span>
      <div data-handle aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-0">
        <span className="absolute inset-y-0 -left-px w-0.5 bg-pearl/90" />
        <span className="absolute left-0 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-pearl text-navy-900 shadow-[0_8px_24px_-6px_rgb(0_0_0/0.6)]">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </span>
      </div>
    </div>
  )
}
