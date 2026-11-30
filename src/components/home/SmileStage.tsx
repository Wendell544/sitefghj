import { useId } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * Sorriso ilustrado e ANIMADO usado no simulador.
 * Cada dente é um <g> que se move só com transform (x, y, rotate) via Framer Motion,
 * e a cor muda com um "véu" amarelado cuja opacidade varia — tudo fluido, com efeito onda.
 */
export type SmileParams = {
  /** 0 = branco · 1 = amarelado */
  stain: number
  /** espaços entre os dentes (diastemas) */
  gaps: number
  /** dentes tortos / desalinhados */
  crooked: number
  /** desgaste dos bordos (dentes mais curtos) */
  worn: number
  /** comprimentos irregulares */
  uneven: number
}

type ToothKind = 'central' | 'lateral' | 'canine' | 'premolar' | 'premolar2'
const HALF: { kind: ToothKind; w: number; h: number }[] = [
  { kind: 'central', w: 46, h: 1 },
  { kind: 'lateral', w: 36, h: 0.86 },
  { kind: 'canine', w: 34, h: 0.95 },
  { kind: 'premolar', w: 30, h: 0.82 },
  { kind: 'premolar2', w: 27, h: 0.76 },
]
const CENTER = 240
const BASE_HEIGHT = 116
const EDGE_OFFSET: Record<ToothKind, number> = { central: 0, lateral: -5, canine: -1, premolar: -3, premolar2: -5 }
const edgeAt = (cx: number) => 194 - 0.0015 * (cx - CENTER) ** 2

/* Quanto cada "problema" mexe em cada dente — [lado direito, lado esquerdo] por posição */
const GAP_SHIFT = [6, 11, 15, 18, 20]
const ROTATE = [[7, -9], [-12, 10], [6, -5], [0, 0], [0, 0]]
const CROOKED_DY = [[3, -4], [-6, 5], [2, -3], [0, 0], [0, 0]]
const UNEVEN_DY = [[-8, 4], [5, -7], [-3, 3], [0, 0], [0, 0]]
const WORN_UP = [15, 14, 12, 6, 5]

type Tooth = { key: string; kind: ToothKind; x: number; w: number; edge: number; height: number; side: 1 | -1; index: number }

function baseTeeth(): Tooth[] {
  const teeth: Tooth[] = []
  for (const side of [-1, 1] as const) {
    let cursor = CENTER
    HALF.forEach((t, index) => {
      const x0 = side === 1 ? cursor : cursor - t.w
      cursor = side === 1 ? x0 + t.w : x0
      const cx = x0 + t.w / 2
      teeth.push({
        key: `${side}-${index}`,
        kind: t.kind,
        x: x0,
        w: t.w,
        edge: edgeAt(cx) + EDGE_OFFSET[t.kind],
        height: BASE_HEIGHT * t.h,
        side,
        index,
      })
    })
  }
  return teeth
}
const TEETH = baseTeeth()

function toothPath(t: Tooth) {
  const { x, w, edge } = t
  const top = edge - t.height
  const r = Math.min(w * 0.34, 13)
  if (t.kind === 'canine') {
    const mid = x + w / 2
    return `M${x} ${top} L${x + w} ${top} L${x + w - 1} ${edge - 13} Q${x + w - 3} ${edge - 4} ${mid + 4} ${edge} Q${mid} ${edge + 2.5} ${mid - 4} ${edge} Q${x + 3} ${edge - 4} ${x + 1} ${edge - 13} Z`
  }
  return `M${x} ${top} L${x + w} ${top} L${x + w} ${edge - r} Q${x + w} ${edge} ${x + w - r} ${edge} L${x + r} ${edge} Q${x} ${edge} ${x} ${edge - r} Z`
}

export function SmileStage({ params, glow = false, className }: { params: SmileParams; glow?: boolean; className?: string }) {
  const uid = useId().replace(/:/g, '')
  const reduce = useReducedMotion()
  const opening = 'M72 140 C 142 109, 338 109, 408 140 C 340 222, 140 222, 72 140 Z'

  return (
    <svg viewBox="0 0 480 300" role="img" aria-label="Ilustração do sorriso simulado" className={cn('h-full w-full', className)} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`bg-${uid}`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0" stopColor="#1f2841" />
          <stop offset="1" stopColor="#0a0d16" />
        </radialGradient>
        <linearGradient id={`pearl-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9E3D6" />
          <stop offset="0.55" stopColor="#FBF8F2" />
          <stop offset="0.92" stopColor="#FBF8F2" />
          <stop offset="1" stopColor="#DCE3EA" />
        </linearGradient>
        <linearGradient id={`stain-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C9A764" />
          <stop offset="0.55" stopColor="#E3CC94" />
          <stop offset="1" stopColor="#CDBF98" />
        </linearGradient>
        <linearGradient id={`cavity-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a1a22" />
          <stop offset="1" stopColor="#13080b" />
        </linearGradient>
        <linearGradient id={`lipU-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8646f" />
          <stop offset="1" stopColor="#7f4450" />
        </linearGradient>
        <linearGradient id={`lipL-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9b5663" />
          <stop offset="0.55" stopColor="#b77682" />
          <stop offset="1" stopColor="#8a4c58" />
        </linearGradient>
        <radialGradient id={`gloss-${uid}`} cx="0.5" cy="0.35" r="0.6">
          <stop offset="0" stopColor="#fff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`mouth-${uid}`}>
          <path d={opening} />
        </clipPath>
        <filter id={`soft-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      <rect width="480" height="300" fill={`url(#bg-${uid})`} />
      <motion.ellipse
        cx="240"
        cy="160"
        rx="190"
        ry="90"
        fill="#c9a86a"
        filter={`url(#soft-${uid})`}
        initial={false}
        animate={{ opacity: glow ? 0.14 : 0 }}
        transition={{ duration: 0.8 }}
      />

      <path d={opening} fill={`url(#cavity-${uid})`} />
      <g clipPath={`url(#mouth-${uid})`}>
        <path d="M60 100 C 150 132, 330 132, 420 100 L420 60 L60 60 Z" fill="#c98b93" opacity="0.9" />
        <path d="M100 222 C 170 186, 310 186, 380 222 L380 240 L100 240 Z" fill="#cfc6b6" opacity="0.18" />
        {TEETH.map((t) => {
          const s = t.side === 1 ? 0 : 1
          const x = params.gaps * GAP_SHIFT[t.index] * t.side
          const y = params.crooked * CROOKED_DY[t.index][s] + params.uneven * UNEVEN_DY[t.index][s] - params.worn * WORN_UP[t.index]
          const rotate = params.crooked * ROTATE[t.index][s]
          const cx = t.x + t.w / 2
          const cy = t.edge - t.height / 2
          return (
            <motion.g
              key={t.key}
              initial={false}
              animate={{ x, y, rotate }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 140, damping: 16, mass: 0.9, delay: (t.index * 2 + (t.side === 1 ? 0 : 1)) * 0.03 }
              }
            >
              <path d={toothPath(t)} fill={`url(#pearl-${uid})`} stroke="#b9ae98" strokeOpacity={0.55} strokeWidth={0.8} />
              <motion.path
                d={toothPath(t)}
                fill={`url(#stain-${uid})`}
                initial={false}
                animate={{ opacity: params.stain }}
                transition={{ duration: 0.7, delay: t.index * 0.03 }}
              />
              <motion.ellipse
                cx={cx - t.w * 0.12}
                cy={cy + t.height * 0.12}
                rx={t.w * 0.18}
                ry={t.height * 0.22}
                fill={`url(#gloss-${uid})`}
                initial={false}
                animate={{ opacity: 0.35 + (1 - params.stain) * 0.6 }}
                transition={{ duration: 0.7 }}
              />
            </motion.g>
          )
        })}
        <path d={opening} fill="none" stroke="#1a0a0f" strokeWidth="14" opacity="0.55" filter={`url(#soft-${uid})`} />
      </g>

      <path
        d="M58 141 C 100 98, 176 80, 222 94 C 231 88, 249 88, 258 94 C 304 80, 380 98, 422 141 C 356 109, 124 109, 58 141 Z"
        fill={`url(#lipU-${uid})`}
      />
      <path d="M58 141 C 140 223, 340 223, 422 141 C 392 222, 316 266, 240 266 C 164 266, 88 222, 58 141 Z" fill={`url(#lipL-${uid})`} />
      <path d="M170 238 C 205 250, 275 250, 310 238" stroke="#fff" strokeOpacity="0.22" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M196 98 C 214 93, 228 96, 236 100" stroke="#fff" strokeOpacity="0.16" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  )
}
