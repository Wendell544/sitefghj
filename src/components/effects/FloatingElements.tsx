import { useMemo, type CSSProperties } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ToothMark } from '@/components/brand/ToothMark'
import { SparkleIcon } from '@/components/brand/icons'
import { cn } from '@/lib/utils'

type FloatItem = {
  kind: 'tooth' | 'sparkle'
  /** posição em % do container */
  x: number
  y: number
  /** tamanho em px */
  size: number
  /** profundidade 0..1 — controla parallax, desfoque e opacidade */
  depth: number
  rotate?: number
  delay?: number
}

const PRESETS: Record<'hero' | 'section' | 'minimal', FloatItem[]> = {
  hero: [
    { kind: 'tooth', x: 6, y: 18, size: 54, depth: 0.7, rotate: -14, delay: 0 },
    { kind: 'tooth', x: 88, y: 12, size: 34, depth: 0.35, rotate: 18, delay: 1.2 },
    { kind: 'tooth', x: 78, y: 74, size: 68, depth: 0.9, rotate: 10, delay: 0.6 },
    { kind: 'tooth', x: 16, y: 80, size: 28, depth: 0.25, rotate: 24, delay: 2 },
    { kind: 'tooth', x: 48, y: 6, size: 22, depth: 0.2, rotate: -6, delay: 1.6 },
    { kind: 'sparkle', x: 28, y: 30, size: 14, depth: 0.5, delay: 0.3 },
    { kind: 'sparkle', x: 66, y: 22, size: 18, depth: 0.6, delay: 1.1 },
    { kind: 'sparkle', x: 92, y: 46, size: 12, depth: 0.4, delay: 2.1 },
    { kind: 'sparkle', x: 10, y: 52, size: 16, depth: 0.55, delay: 1.5 },
    { kind: 'sparkle', x: 56, y: 88, size: 12, depth: 0.3, delay: 0.8 },
    { kind: 'sparkle', x: 38, y: 64, size: 10, depth: 0.3, delay: 2.6 },
  ],
  section: [
    { kind: 'tooth', x: 4, y: 20, size: 40, depth: 0.5, rotate: -12, delay: 0.2 },
    { kind: 'tooth', x: 92, y: 66, size: 52, depth: 0.7, rotate: 14, delay: 1 },
    { kind: 'sparkle', x: 18, y: 78, size: 14, depth: 0.5, delay: 0.6 },
    { kind: 'sparkle', x: 84, y: 18, size: 16, depth: 0.5, delay: 1.4 },
    { kind: 'sparkle', x: 60, y: 8, size: 10, depth: 0.3, delay: 2.2 },
  ],
  minimal: [
    { kind: 'sparkle', x: 12, y: 30, size: 12, depth: 0.4, delay: 0.4 },
    { kind: 'sparkle', x: 88, y: 60, size: 14, depth: 0.5, delay: 1.2 },
    { kind: 'tooth', x: 94, y: 16, size: 30, depth: 0.4, rotate: 12, delay: 0.8 },
  ],
}

function Floater({ item }: { item: FloatItem }) {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const parallaxY = useTransform(scrollY, [0, 1000], [0, -220 * item.depth])
  const blur = item.depth < 0.3 ? 'blur(1.5px)' : item.depth < 0.5 ? 'blur(0.6px)' : undefined
  const opacity = item.kind === 'tooth' ? 0.18 + item.depth * 0.32 : 0.55 + item.depth * 0.45

  return (
    <motion.div
      className="absolute"
      style={{
        left: `${item.x}%`,
        top: `${item.y}%`,
        width: item.size,
        height: item.kind === 'tooth' ? item.size * 1.12 : item.size,
        y: reduce ? 0 : parallaxY,
        filter: blur,
        opacity,
      }}
    >
      <motion.div
        animate={
          reduce
            ? undefined
            : item.kind === 'tooth'
              ? { y: [0, -18, 0], rotate: [item.rotate ?? 0, (item.rotate ?? 0) + 7, item.rotate ?? 0] }
              : { scale: [0.55, 1, 0.55], opacity: [0.25, 1, 0.25], rotate: [0, 45, 0] }
        }
        transition={{
          duration: item.kind === 'tooth' ? 7 + item.depth * 3 : 3.4 + item.depth,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: item.delay ?? 0,
        }}
        style={{ rotate: item.rotate ?? 0 }}
        className="size-full"
      >
        {item.kind === 'tooth' ? (
          <ToothMark variant="line" strokeWidth={2} className="size-full drop-shadow-[0_0_14px_rgb(201_168_106/0.45)]" />
        ) : (
          <SparkleIcon className="size-full text-gold-light drop-shadow-[0_0_8px_rgb(230_209_161/0.9)]" />
        )}
      </motion.div>
    </motion.div>
  )
}

/** Dentes e brilhos dourados flutuando ao fundo, com parallax. */
export function FloatingElements({
  preset = 'section',
  className,
}: {
  preset?: keyof typeof PRESETS
  className?: string
}) {
  const items = PRESETS[preset]
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      {items.map((item, i) => (
        <Floater key={i} item={item} />
      ))}
    </div>
  )
}

/** Poeira dourada subindo lentamente (CSS puro, leve no celular). */
export function GoldDust({ count = 26, className }: { count?: number; className?: string }) {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const seed = Math.sin(i * 999.7) * 10000
        const r = (n: number) => {
          const v = Math.sin(seed + n) * 10000
          return v - Math.floor(v)
        }
        return {
          left: r(1) * 100,
          size: 1.5 + r(2) * 2.5,
          duration: 9 + r(3) * 12,
          delay: -r(4) * 20,
          drift: (r(5) - 0.5) * 60,
          opacity: 0.35 + r(6) * 0.5,
        }
      }),
    [count],
  )
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      {particles.map((p, i) => (
        <span
          key={i}
          className="gold-dust absolute bottom-[-10px] rounded-full bg-gold-light"
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              '--drift': `${p.drift}px`,
              '--o': p.opacity,
              boxShadow: `0 0 ${p.size * 4}px rgb(230 209 161 / 0.8)`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
