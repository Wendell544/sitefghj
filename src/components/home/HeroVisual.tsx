import { useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { Gem, Hand } from 'lucide-react'
import { ToothMark } from '@/components/brand/ToothMark'
import { SparkleIcon } from '@/components/brand/icons'
import { Photo } from '@/components/Photo'
import { SparkleBurst } from '@/components/effects/SparkleBurst'
import { useParallax } from '@/hooks/useParallax'
import { CLINIC } from '@/lib/clinic'
import { EASE_OUT_EXPO, haptic } from '@/lib/motion'
import { photo } from '@/lib/photos'

/**
 * Visual interativo do hero:
 *  - inclina em 3D acompanhando o mouse (camadas com profundidades diferentes = parallax);
 *  - o dente pode ser arrastado/girado com o dedo ou o mouse e volta com efeito mola;
 *  - toque/clique solta uma explosão de brilhos dourados.
 */
export function HeroVisual({ show }: { show: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const scrollY = useParallax(ref, 36)
  const reduce = useReducedMotion()
  const hasPhoto = Boolean(photo('hero'))

  // Posição do mouse dentro do visual (0..1) → inclinação e parallax
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const spring = { stiffness: 140, damping: 18, mass: 0.6 }
  const rotateX = useSpring(useTransform(py, [0, 1], [8, -8]), spring)
  const rotateY = useSpring(useTransform(px, [0, 1], [-10, 10]), spring)
  const nearX = useSpring(useTransform(px, [0, 1], [-18, 18]), spring)
  const nearY = useSpring(useTransform(py, [0, 1], [-14, 14]), spring)
  const farX = useSpring(useTransform(px, [0, 1], [10, -10]), spring)
  const farY = useSpring(useTransform(py, [0, 1], [8, -8]), spring)

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }
  function onPointerLeave() {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.94, y: 30 }}
      animate={show ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.94, y: 30 }}
      transition={{ duration: 1.3, delay: 0.25, ease: EASE_OUT_EXPO }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative mx-auto w-full max-w-[400px] [perspective:1200px] sm:max-w-[460px] lg:max-w-[500px]"
    >
      <motion.div style={reduce ? undefined : { rotateX, rotateY }} className="relative [transform-style:preserve-3d]">
        {/* Arcos decorativos (camada "de trás") */}
        <motion.div aria-hidden style={{ x: farX, y: farY }} className="absolute -inset-6 rounded-t-[999px] rounded-b-[2.5rem] border border-gold/15 sm:-inset-9" />
        <motion.div aria-hidden style={{ x: farX, y: farY }} className="absolute -inset-12 hidden rounded-t-[999px] rounded-b-[3rem] border border-gold/[0.07] sm:block" />

        <motion.div
          style={{ y: scrollY }}
          className="border-gold-gradient relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] shadow-lux-lg"
        >
          {hasPhoto ? (
            <Photo name="hero" alt={`Sorriso transformado na ${CLINIC.name}`} priority fallback={null} />
          ) : (
            <InteractiveTooth nearX={nearX} nearY={nearY} farX={farX} farY={farY} show={show} />
          )}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy-950/80 to-transparent" />
        </motion.div>

        {/* Selos flutuantes (camada "da frente") */}
        <motion.div style={{ x: nearX, y: nearY }} className="absolute -left-3 top-[20%] sm:-left-10">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={show ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }}
            transition={{ duration: 1, delay: 0.9, ease: EASE_OUT_EXPO }}
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="glass border-gold-gradient flex items-center gap-3 rounded-2xl px-4 py-3 shadow-lux-md"
            >
              <span className="grid size-10 place-items-center rounded-full bg-gold-gradient text-navy">
                <Gem className="size-5" />
              </span>
              <span className="leading-tight">
                <span className="block text-[13px] font-bold text-pearl">Lentes de contato</span>
                <span className="block text-[11.5px] text-muted-foreground">Naturais e sob medida</span>
              </span>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div style={{ x: nearX, y: nearY }} className="absolute -right-2 bottom-[13%] sm:-right-10">
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={show ? { opacity: 1, x: 0 } : { opacity: 0, x: 24 }}
            transition={{ duration: 1, delay: 1.1, ease: EASE_OUT_EXPO }}
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, 10, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              className="glass border-gold-gradient flex items-center gap-3 rounded-2xl px-4 py-3 shadow-lux-md"
            >
              <span className="grid size-10 place-items-center rounded-full border border-gold/40 bg-navy-900">
                <ToothMark className="h-6 w-5" />
              </span>
              <span className="leading-tight">
                <span className="block font-display text-[17px] font-semibold text-pearl">{CLINIC.doctor}</span>
                <span className="block text-[11.5px] text-muted-foreground">{CLINIC.doctorTitle}</span>
              </span>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div
          style={{ x: nearX, y: nearY }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={show ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.9, delay: 1.3, ease: EASE_OUT_EXPO }}
          className="absolute -top-2 right-[6%] grid size-[92px] place-items-center rounded-full border border-gold/40 bg-navy-950/80 text-center shadow-[0_0_40px_rgb(201_168_106/0.3)] backdrop-blur-md sm:size-[104px]"
        >
          <span className="leading-none">
            <span className="text-gold-gradient block font-display text-[30px] font-semibold sm:text-[34px]">{CLINIC.stats.cases}+</span>
            <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.2em] text-pearl/70">casos</span>
          </span>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

type Layer = ReturnType<typeof useSpring>

/** Dente perolado: arraste para girar; toque para soltar brilhos. */
function InteractiveTooth({ nearX, nearY, farX, farY, show }: { nearX: Layer; nearY: Layer; farX: Layer; farY: Layer; show: boolean }) {
  const reduce = useReducedMotion()
  const dragX = useMotionValue(0)
  const rotate = useTransform(dragX, [-160, 160], [-22, 22])
  const rotateY = useTransform(dragX, [-160, 160], [-38, 38])
  const [burst, setBurst] = useState(0)
  const [interacted, setInteracted] = useState(false)

  function celebrate() {
    setBurst((b) => b + 1)
    setInteracted(true)
    haptic(10)
  }

  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#25304d_0%,#141b2e_45%,#0b0f1a_100%)]">
      <div aria-hidden className="absolute left-1/2 top-[44%] size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/25 blur-[70px]" />

      {/* Órbitas (camada distante) */}
      <motion.svg aria-hidden style={{ x: farX, y: farY }} viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" fill="none">
        <defs>
          <linearGradient id="orbit-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E6D1A1" stopOpacity="0.9" />
            <stop offset="0.5" stopColor="#C9A86A" stopOpacity="0.15" />
            <stop offset="1" stopColor="#E6D1A1" stopOpacity="0.7" />
          </linearGradient>
          <filter id="hero-soft" x="-50%" y="-200%" width="200%" height="500%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        <g className={reduce ? '' : 'origin-[200px_220px] animate-spin-slow'}>
          <ellipse cx="200" cy="220" rx="170" ry="58" stroke="url(#orbit-g)" strokeWidth="1.2" transform="rotate(-18 200 220)" />
          <circle cx="40" cy="268" r="3.5" fill="#F1E2BB" />
        </g>
        <g className={reduce ? '' : 'origin-[200px_220px] animate-[spin_40s_linear_infinite_reverse]'}>
          <ellipse cx="200" cy="220" rx="150" ry="150" stroke="#C9A86A" strokeOpacity="0.14" strokeDasharray="2 8" />
          <circle cx="350" cy="220" r="2.5" fill="#E6D1A1" />
        </g>
        <ellipse cx="200" cy="398" rx="80" ry="10" fill="#C9A86A" opacity="0.18" filter="url(#hero-soft)" />
      </motion.svg>

      {/* Dente (camada próxima) — arrastável */}
      <motion.div style={{ x: nearX, y: nearY }} className="relative w-[46%]">
        <motion.div
          drag={reduce ? false : 'x'}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.55}
          dragSnapToOrigin
          dragTransition={{ bounceStiffness: 260, bounceDamping: 14 }}
          onDragStart={celebrate}
          onTap={celebrate}
          whileTap={{ scale: 0.95 }}
          style={{ x: dragX, rotate, rotateY }}
          data-cursor-label="Arraste"
          role="button"
          tabIndex={0}
          aria-label="Dente interativo: arraste para girar ou toque para brilhar"
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && celebrate()}
          className="relative cursor-grab touch-pan-y outline-none active:cursor-grabbing [perspective:800px] focus-visible:ring-2 focus-visible:ring-gold/60"
        >
          <motion.div
            animate={reduce ? undefined : { y: [0, -14, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ToothMark variant="pearl" className="pointer-events-none h-auto w-full drop-shadow-[0_30px_50px_rgb(0_0_0/0.55)]" />
          </motion.div>
          <SparkleIcon className="pointer-events-none absolute -right-3 top-2 size-7 animate-twinkle text-gold-light" />
          <SparkleIcon className="pointer-events-none absolute -left-4 top-1/2 size-4 animate-twinkle text-gold-light [animation-delay:1.2s]" />
          <SparkleIcon className="pointer-events-none absolute bottom-6 right-6 size-3 animate-twinkle text-pearl [animation-delay:2s]" />
          <SparkleBurst burstKey={burst} count={14} radius={130} />
        </motion.div>
      </motion.div>

      {/* Dica de interação */}
      <AnimatePresence>
        {show && !interacted && !reduce && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.6, delay: 1.6, ease: EASE_OUT_EXPO }}
            className="pointer-events-none absolute left-1/2 top-[9%] -translate-x-1/2"
          >
            <span className="glass flex items-center gap-2 whitespace-nowrap rounded-full border border-gold/25 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-pearl/80">
              <Hand className="size-3.5 animate-bounce-x text-gold" />
              Arraste o dente
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
