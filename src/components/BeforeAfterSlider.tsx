import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { animate, useInView, useReducedMotion, type AnimationPlaybackControls } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type BeforeAfterSliderProps = {
  before: ReactNode
  after: ReactNode
  className?: string
  /** posição inicial (0–100) */
  initial?: number
  /** anima o divisor ao entrar na tela para indicar que é arrastável */
  hint?: boolean
  label?: string
}

const clamp = (v: number) => Math.min(100, Math.max(0, v))

/** Comparador antes/depois com divisor arrastável (mouse, toque e teclado). */
export function BeforeAfterSlider({
  before,
  after,
  className,
  initial = 50,
  hint = true,
  label = 'Comparar antes e depois',
}: BeforeAfterSliderProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState(initial)
  const [dragging, setDragging] = useState(false)
  const hintRef = useRef<AnimationPlaybackControls | null>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!hint || !inView || reduce) return
    hintRef.current = animate(initial, [initial, 24, 76, initial], {
      duration: 2.6,
      ease: 'easeInOut',
      delay: 0.3,
      onUpdate: (v) => setPos(v),
    })
    return () => hintRef.current?.stop()
  }, [hint, inView, reduce, initial])

  function updateFromClientX(clientX: number) {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setPos(clamp(((clientX - rect.left) / rect.width) * 100))
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    hintRef.current?.stop()
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
    updateFromClientX(e.clientX)
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (dragging) updateFromClientX(e.clientX)
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    setDragging(false)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.shiftKey ? 10 : 4
    const map: Record<string, number> = {
      ArrowLeft: pos - step,
      ArrowDown: pos - step,
      ArrowRight: pos + step,
      ArrowUp: pos + step,
      Home: 0,
      End: 100,
    }
    if (e.key in map) {
      e.preventDefault()
      hintRef.current?.stop()
      setPos(clamp(map[e.key]))
    }
  }

  return (
    <div
      ref={ref}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      data-cursor-label="Arraste"
      className={cn(
        'group relative aspect-[4/3] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-2xl bg-navy-800',
        className,
      )}
    >
      <div className="absolute inset-0">{after}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {before}
      </div>

      <span
        className="pointer-events-none absolute left-3 top-3 rounded-full border border-pearl/20 bg-navy-950/60 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.22em] text-pearl backdrop-blur-md transition-opacity duration-300"
        style={{ opacity: pos < 12 ? 0 : 1 }}
      >
        Antes
      </span>
      <span
        className="pointer-events-none absolute right-3 top-3 rounded-full border border-gold/40 bg-navy-950/60 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.22em] text-gold-light backdrop-blur-md transition-opacity duration-300"
        style={{ opacity: pos > 88 ? 0 : 1 }}
      >
        Depois
      </span>

      {/* Divisor */}
      <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }}>
        <div className="absolute inset-y-0 -translate-x-1/2 w-[2px] bg-gradient-to-b from-gold-light/0 via-gold-light to-gold-light/0 shadow-[0_0_14px_rgb(230_209_161/0.9)]" />
        <div
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={`${Math.round(pos)}% antes`}
          onKeyDown={onKeyDown}
          className={cn(
            'pointer-events-auto absolute top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold-light/80 bg-navy-950/70 text-gold-light shadow-[0_0_30px_rgb(201_168_106/0.5)] backdrop-blur-md transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light',
            dragging ? 'scale-110' : 'group-hover:scale-105',
          )}
        >
          <span className="flex items-center">
            <ChevronLeft className="-mr-1 size-4" />
            <ChevronRight className="-ml-1 size-4" />
          </span>
        </div>
      </div>
    </div>
  )
}
