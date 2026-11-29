import { useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Gem } from 'lucide-react'
import { ToothMark } from '@/components/brand/ToothMark'
import { SparkleIcon } from '@/components/brand/icons'
import { Photo } from '@/components/Photo'
import { useParallax } from '@/hooks/useParallax'
import { EASE_LUX } from '@/components/effects/Reveal'
import { CLINIC } from '@/lib/clinic'

/** Arte de reserva do hero: dente perolado como uma joia, com órbitas douradas. */
function HeroArt() {
  const reduce = useReducedMotion()
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#25304d_0%,#141b2e_45%,#0b0f1a_100%)]">
      <div aria-hidden className="absolute left-1/2 top-[44%] size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/25 blur-[70px]" />
      <svg aria-hidden viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" fill="none">
        <defs>
          <filter id="hero-soft" x="-50%" y="-200%" width="200%" height="500%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
          <linearGradient id="orbit-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E6D1A1" stopOpacity="0.9" />
            <stop offset="0.5" stopColor="#C9A86A" stopOpacity="0.15" />
            <stop offset="1" stopColor="#E6D1A1" stopOpacity="0.7" />
          </linearGradient>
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
      </svg>
      <motion.div
        className="relative w-[46%]"
        animate={reduce ? undefined : { y: [0, -14, 0], rotate: [-2, 2, -2] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ToothMark variant="pearl" className="h-auto w-full drop-shadow-[0_30px_50px_rgb(0_0_0/0.55)]" />
        <SparkleIcon className="absolute -right-3 top-2 size-7 animate-twinkle text-gold-light" />
        <SparkleIcon className="absolute -left-4 top-1/2 size-4 animate-twinkle text-gold-light [animation-delay:1.2s]" />
        <SparkleIcon className="absolute bottom-6 right-6 size-3 animate-twinkle text-pearl [animation-delay:2s]" />
      </motion.div>
    </div>
  )
}

export function HeroVisual() {
  const ref = useRef<HTMLDivElement>(null)
  const y = useParallax(ref, 36)
  const reduce = useReducedMotion()

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.94, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 1.3, delay: 0.25, ease: EASE_LUX }}
      className="relative mx-auto w-full max-w-[420px] sm:max-w-[460px] lg:max-w-[500px]"
    >
      {/* Arcos decorativos */}
      <div aria-hidden className="absolute -inset-6 rounded-t-[999px] rounded-b-[2.5rem] border border-gold/15 sm:-inset-9" />
      <div aria-hidden className="absolute -inset-12 hidden rounded-t-[999px] rounded-b-[3rem] border border-gold/[0.07] sm:block" />

      <motion.div
        style={{ y }}
        className="border-gold-gradient relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] shadow-[0_50px_120px_-40px_rgb(0_0_0/0.9),0_0_80px_-30px_rgb(201_168_106/0.35)]"
      >
        <Photo
          name="hero"
          alt={`Sorriso transformado na ${CLINIC.name}`}
          priority
          fallback={<HeroArt />}
        />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy-950/80 to-transparent" />
      </motion.div>

      {/* Selos flutuantes */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, delay: 0.9, ease: EASE_LUX }}
        className="absolute -left-3 top-[20%] sm:-left-10"
      >
        <motion.div
          animate={reduce ? undefined : { y: [0, -10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="glass border-gold-gradient flex items-center gap-3 rounded-2xl px-4 py-3 shadow-2xl"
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

      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, delay: 1.1, ease: EASE_LUX }}
        className="absolute -right-2 bottom-[13%] sm:-right-10"
      >
        <motion.div
          animate={reduce ? undefined : { y: [0, 10, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="glass border-gold-gradient flex items-center gap-3 rounded-2xl px-4 py-3 shadow-2xl"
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

      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, delay: 1.3, ease: EASE_LUX }}
        className="absolute -top-2 right-[6%] grid size-[92px] place-items-center rounded-full border border-gold/40 bg-navy-950/80 text-center shadow-[0_0_40px_rgb(201_168_106/0.3)] backdrop-blur-md sm:size-[104px]"
      >
        <span className="leading-none">
          <span className="text-gold-gradient block font-display text-[30px] font-semibold sm:text-[34px]">
            {CLINIC.stats.cases}+
          </span>
          <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.2em] text-pearl/70">casos</span>
        </span>
      </motion.div>
    </motion.div>
  )
}
