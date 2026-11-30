import { useEffect, useRef, useState } from 'react'
import { gsap, hasFinePointer, prefersReducedMotion } from '@/site/motion/gsap'

/**
 * Cursor personalizado (só com mouse): um ponto que acompanha na hora e um anel que
 * vem atrás com inércia. Elementos podem pedir um rótulo: data-cursor="Arraste".
 * Links e botões ampliam o anel. Tudo com transform — zero recálculo de layout.
 */
export function Cursor() {
  const [enabled] = useState(() => hasFinePointer() && !prefersReducedMotion())
  const rootRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!enabled) return
    const root = rootRef.current!
    const dot = dotRef.current!
    const ring = ringRef.current!
    const label = labelRef.current!
    document.documentElement.classList.add('has-cursor')

    const ringX = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3.out' })
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3.out' })
    let visible = false
    let state = ''
    let text = ''

    const setState = (next: string, nextText = '') => {
      if (next !== state) {
        root.dataset.state = next
        state = next
      }
      if (nextText !== text) {
        label.textContent = nextText
        text = nextText
      }
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      gsap.set(dot, { x: e.clientX, y: e.clientY })
      ringX(e.clientX)
      ringY(e.clientY)
      if (!visible) {
        visible = true
        gsap.set(ring, { x: e.clientX, y: e.clientY })
        root.dataset.visible = 'true'
      }
    }
    const onOver = (e: PointerEvent) => {
      const target = e.target as Element | null
      if (!target?.closest) return
      const labelled = target.closest<HTMLElement>('[data-cursor]')
      if (labelled) return setState('label', labelled.dataset.cursor ?? '')
      if (target.closest('input, textarea, select, iframe, [contenteditable="true"]')) return setState('hidden')
      if (target.closest('a, button, [role="button"], [role="radio"], [role="tab"], label, summary')) return setState('hover')
      setState('')
    }
    const onLeave = () => {
      visible = false
      root.dataset.visible = 'false'
    }
    const onDown = () => root.classList.add('is-pressed')
    const onUp = () => root.classList.remove('is-pressed')

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div ref={rootRef} className="cursor" data-visible="false" aria-hidden>
      <div ref={ringRef} className="cursor__ring">
        <div className="cursor__ring-inner">
          <span ref={labelRef} className="cursor__label" />
        </div>
      </div>
      <div ref={dotRef} className="cursor__dot" />
    </div>
  )
}
