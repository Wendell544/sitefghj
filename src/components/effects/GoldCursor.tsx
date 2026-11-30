import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

const INTERACTIVE = 'a, button, [role="button"], input, select, textarea, label, summary, [data-cursor="hover"]'

/** Cursor com brilho dourado — somente em desktop (mouse) e sem "reduzir movimento". */
export function GoldCursor() {
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [pressed, setPressed] = useState(false)
  /** Texto exibido dentro do anel (ex.: "Arraste") — vem do atributo data-cursor-label */
  const [label, setLabel] = useState<string | null>(null)

  const x = useMotionValue(-200)
  const y = useMotionValue(-200)
  const ringX = useSpring(x, { stiffness: 260, damping: 24, mass: 0.5 })
  const ringY = useSpring(y, { stiffness: 260, damping: 24, mass: 0.5 })
  const glowX = useSpring(x, { stiffness: 60, damping: 18, mass: 0.8 })
  const glowY = useSpring(y, { stiffness: 60, damping: 18, mass: 0.8 })

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const update = () => setEnabled(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!enabled) return
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
    }
    const onOver = (e: PointerEvent) => {
      const target = e.target as Element | null
      setHovering(Boolean(target?.closest?.(INTERACTIVE)))
      setLabel(target?.closest?.('[data-cursor-label]')?.getAttribute('data-cursor-label') ?? null)
    }
    const onLeave = () => setVisible(false)
    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const ringSize = label ? 84 : hovering ? 58 : 34

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100] hidden md:block">
      {/* Halo dourado amplo */}
      <motion.div
        className="absolute left-0 top-0 size-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
        style={{
          x: glowX,
          y: glowY,
          background: 'radial-gradient(circle, rgb(201 168 106 / 0.13) 0%, rgb(201 168 106 / 0.05) 35%, transparent 65%)',
        }}
        animate={{ opacity: visible ? 1 : 0 }}
      />
      {/* Anel */}
      <motion.div
        className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold-light/70"
        style={{ x: ringX, y: ringY }}
        animate={{
          width: ringSize,
          height: ringSize,
          opacity: visible ? 1 : 0,
          scale: pressed ? 0.82 : 1,
          backgroundColor: label ? 'rgba(11,15,26,0.72)' : hovering ? 'rgba(201,168,106,0.14)' : 'rgba(201,168,106,0)',
          boxShadow: hovering || label ? '0 0 26px rgba(230,209,161,0.45)' : '0 0 14px rgba(230,209,161,0.25)',
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      >
        <motion.span
          className="absolute inset-0 grid place-items-center text-[10px] font-bold uppercase tracking-[0.18em] text-gold-light"
          animate={{ opacity: label ? 1 : 0, scale: label ? 1 : 0.6 }}
          transition={{ duration: 0.25 }}
        >
          {label}
        </motion.span>
      </motion.div>
      {/* Ponto */}
      <motion.div
        className="absolute left-0 top-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-light shadow-[0_0_10px_2px_rgb(230_209_161/0.8)]"
        style={{ x, y }}
        animate={{ opacity: visible && !hovering ? 1 : 0 }}
      />
    </div>
  )
}
