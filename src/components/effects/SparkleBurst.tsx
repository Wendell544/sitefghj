import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { SparkleIcon } from '@/components/brand/icons'
import { EASE_OUT_EXPO } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** Número pseudoaleatório determinístico (puro: mesmo resultado para os mesmos argumentos). */
const rand = (a: number, b: number) => {
  const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453
  return v - Math.floor(v)
}

/**
 * Explosão de brilhos dourados a partir do centro. Mude `burstKey` para disparar de novo.
 * Cada partícula anima só transform + opacity.
 */
export function SparkleBurst({
  burstKey,
  count = 12,
  radius = 110,
  className,
}: {
  burstKey: number
  count?: number
  radius?: number
  className?: string
}) {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + rand(i, burstKey) * 0.6
        const distance = radius * (0.55 + rand(i + 7, burstKey) * 0.6)
        return {
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
          size: 6 + rand(i + 13, burstKey) * 10,
          delay: rand(i + 29, burstKey) * 0.08,
          dot: i % 3 === 0,
        }
      }),
    [burstKey, count, radius],
  )
  if (!burstKey) return null
  return (
    <div key={burstKey} aria-hidden className={cn('pointer-events-none absolute inset-0 grid place-items-center', className)}>
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className="absolute"
          initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: p.y, scale: 1, opacity: 0, rotate: 120 }}
          transition={{ duration: 1, ease: EASE_OUT_EXPO, delay: p.delay }}
        >
          {p.dot ? (
            <span className="block rounded-full bg-gold-light shadow-[0_0_10px_rgb(230_209_161/0.9)]" style={{ width: p.size / 2, height: p.size / 2 }} />
          ) : (
            <SparkleIcon className="text-gold-light drop-shadow-[0_0_6px_rgb(230_209_161/0.9)]" style={{ width: p.size, height: p.size }} />
          )}
        </motion.span>
      ))}
    </div>
  )
}
