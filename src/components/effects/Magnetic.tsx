import { useEffect, useRef, type ReactNode } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { canHover, prefersReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

/**
 * Efeito "magnético": o conteúdo é levemente puxado em direção ao cursor quando ele se aproxima.
 * Só no desktop (mouse) e sem "reduzir movimento". Usa apenas transform.
 */
export function Magnetic({
  children,
  strength = 0.3,
  radius = 70,
  max = 12,
  className,
}: {
  children: ReactNode
  strength?: number
  radius?: number
  max?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 260, damping: 18, mass: 0.5 })
  const sy = useSpring(y, { stiffness: 260, damping: 18, mass: 0.5 })

  useEffect(() => {
    if (!canHover() || prefersReducedMotion()) return
    const clamp = (v: number) => Math.max(-max, Math.min(max, v))
    const onMove = (e: PointerEvent) => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      const near = Math.abs(dx) < r.width / 2 + radius && Math.abs(dy) < r.height / 2 + radius
      x.set(near ? clamp(dx * strength) : 0)
      y.set(near ? clamp(dy * strength) : 0)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [x, y, strength, radius, max])

  return (
    <motion.div ref={ref} style={{ x: sx, y: sy }} className={cn('inline-flex', className)}>
      {children}
    </motion.div>
  )
}
