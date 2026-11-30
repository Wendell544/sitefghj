import { useId } from 'react'
import { cn } from '@/lib/utils'

/**
 * Ilustração vetorial de sorriso (antes/depois) usada enquanto a clínica não
 * adiciona as fotos reais dos casos. É claramente uma ilustração — não simula
 * fotografia de paciente.
 */
export type SmileScenario = 'veneers' | 'gaps' | 'whitening' | 'ortho' | 'worn'

type ToothKind = 'central' | 'lateral' | 'canine' | 'premolar' | 'premolar2'

const HALF: { kind: ToothKind; w: number; h: number }[] = [
  { kind: 'central', w: 46, h: 1 },
  { kind: 'lateral', w: 36, h: 0.86 },
  { kind: 'canine', w: 34, h: 0.95 },
  { kind: 'premolar', w: 30, h: 0.82 },
  { kind: 'premolar2', w: 27, h: 0.76 },
]

type ToothSpec = {
  kind: ToothKind
  x: number
  w: number
  edge: number
  height: number
  rotate: number
  dy: number
  chip: boolean
  recessed: boolean
}

const CENTER = 240
const BASE_HEIGHT = 112
const edgeAt = (cx: number) => 192 - 0.0015 * (cx - CENTER) ** 2
/** Bordos incisais naturais: laterais levemente mais curtos que os centrais */
const EDGE_OFFSET: Record<ToothKind, number> = { central: 0, lateral: -5, canine: -1, premolar: -3, premolar2: -5 }

function buildTeeth(scenario: SmileScenario, state: 'before' | 'after'): ToothSpec[] {
  const teeth: ToothSpec[] = []
  const before = state === 'before'

  for (const side of [-1, 1] as const) {
    let cursor = CENTER
    HALF.forEach((t, index) => {
      let w = t.w
      let gap = 0
      if (before && scenario === 'gaps') {
        w = t.w - (index < 3 ? 5 : 2)
        gap = index === 0 ? 6 : index < 3 ? 4 : 1
      }
      const x0 = side === 1 ? cursor + gap : cursor - gap - w
      cursor = side === 1 ? x0 + w : x0
      const cx = x0 + w / 2

      let height = BASE_HEIGHT * t.h
      let rotate = 0
      let dy = 0
      let chip = false
      let recessed = false

      if (before) {
        if (scenario === 'veneers') {
          const variation = [[-7, 3], [4, -6], [-2, 2], [0, 0], [0, 0]][index]
          dy = side === 1 ? variation[0] : variation[1]
          chip = index === 0 && side === 1
        }
        if (scenario === 'ortho') {
          rotate = [[7, -9], [-12, 10], [6, -5], [0, 0], [0, 0]][index][side === 1 ? 0 : 1]
          dy = [[3, -4], [-6, 5], [2, -3], [0, 0], [0, 0]][index][side === 1 ? 0 : 1]
          recessed = index === 1 && side === -1
        }
        if (scenario === 'worn') {
          height -= index < 3 ? 15 : 6
        }
      } else {
        // proporções ideais no "depois"
        if (index === 0) height += 4
      }

      teeth.push({ kind: t.kind, x: x0, w, edge: edgeAt(cx) + EDGE_OFFSET[t.kind] + dy, height, rotate, dy, chip, recessed })
    })
  }
  return teeth
}

function toothPath(t: ToothSpec) {
  const { x, w, edge } = t
  const top = edge - t.height
  const r = Math.min(w * 0.34, 13)
  if (t.kind === 'canine') {
    const mid = x + w / 2
    return `M${x} ${top} L${x + w} ${top} L${x + w - 1} ${edge - 13} Q${x + w - 3} ${edge - 4} ${mid + 4} ${edge} Q${mid} ${edge + 2.5} ${mid - 4} ${edge} Q${x + 3} ${edge - 4} ${x + 1} ${edge - 13} Z`
  }
  if (t.chip) {
    // pequena fratura no bordo incisal
    return `M${x} ${top} L${x + w} ${top} L${x + w} ${edge - r} Q${x + w} ${edge} ${x + w - r} ${edge} L${x + w * 0.58} ${edge} L${x + w * 0.46} ${edge - 7} L${x + w * 0.3} ${edge - 5} L${x + r} ${edge - 2} Q${x} ${edge - 2} ${x} ${edge - r - 2} Z`
  }
  return `M${x} ${top} L${x + w} ${top} L${x + w} ${edge - r} Q${x + w} ${edge} ${x + w - r} ${edge} L${x + r} ${edge} Q${x} ${edge} ${x} ${edge - r} Z`
}

const PALETTES = {
  pearl: { top: '#E9E3D6', mid: '#FBF8F2', edge: '#DCE3EA' },
  natural: { top: '#E2D2AE', mid: '#F1E8D3', edge: '#D7D9D6' },
  yellow: { top: '#D2B57A', mid: '#E6D3A3', edge: '#CFC6A8' },
  worn: { top: '#CDB07A', mid: '#E0CC9E', edge: '#C9B98F' },
}

type SmileIllustrationProps = {
  scenario: SmileScenario
  state: 'before' | 'after'
  className?: string
  label?: string
}

export function SmileIllustration({ scenario, state, className, label }: SmileIllustrationProps) {
  const uid = useId().replace(/:/g, '')
  const teeth = buildTeeth(scenario, state)

  const palette =
    state === 'after'
      ? PALETTES.pearl
      : scenario === 'whitening' || scenario === 'veneers'
        ? PALETTES.yellow
        : scenario === 'worn'
          ? PALETTES.worn
          : PALETTES.natural

  const opening = 'M72 140 C 142 109, 338 109, 408 140 C 340 222, 140 222, 72 140 Z'

  return (
    <svg
      viewBox="0 0 480 300"
      role="img"
      aria-label={label ?? `Ilustração de sorriso ${state === 'before' ? 'antes' : 'depois'} do tratamento`}
      className={cn('h-full w-full', className)}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={`bg-${uid}`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0" stopColor={state === 'after' ? '#202a43' : '#1a2132'} />
          <stop offset="1" stopColor="#0a0d16" />
        </radialGradient>
        <linearGradient id={`tooth-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.top} />
          <stop offset="0.55" stopColor={palette.mid} />
          <stop offset="0.92" stopColor={palette.mid} />
          <stop offset="1" stopColor={palette.edge} />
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
          <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`mouth-${uid}`}>
          <path d={opening} />
        </clipPath>
        {/* brilho suave em gradiente (sem filtro de desfoque: repintar fica barato ao arrastar) */}
        <radialGradient id={`halo-${uid}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#c9a86a" stopOpacity="0.16" />
          <stop offset="1" stopColor="#c9a86a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="480" height="300" fill={`url(#bg-${uid})`} />
      {state === 'after' && (
        <ellipse cx="240" cy="160" rx="200" ry="100" fill={`url(#halo-${uid})`} />
      )}

      {/* Boca */}
      <path d={opening} fill={`url(#cavity-${uid})`} />
      <g clipPath={`url(#mouth-${uid})`}>
        {/* gengiva */}
        <path d="M60 100 C 150 132, 330 132, 420 100 L420 60 L60 60 Z" fill="#c98b93" opacity="0.9" />
        {/* dentes inferiores (sombra) */}
        <path d="M100 222 C 170 186, 310 186, 380 222 L380 240 L100 240 Z" fill="#cfc6b6" opacity="0.18" />
        {teeth.map((t, i) => {
          const cx = t.x + t.w / 2
          const cy = t.edge - t.height / 2
          return (
            <g key={i} transform={t.rotate ? `rotate(${t.rotate} ${cx} ${t.edge - 20})` : undefined}>
              <path
                d={toothPath(t)}
                fill={`url(#tooth-${uid})`}
                stroke={t.recessed ? '#7d7466' : '#b9ae98'}
                strokeOpacity={0.55}
                strokeWidth={0.8}
                opacity={t.recessed ? 0.78 : 1}
              />
              {!t.recessed && (
                <ellipse
                  cx={cx - t.w * 0.12}
                  cy={cy + t.height * 0.12}
                  rx={t.w * 0.18}
                  ry={t.height * 0.22}
                  fill={`url(#gloss-${uid})`}
                  opacity={state === 'after' ? 0.9 : 0.45}
                />
              )}
            </g>
          )
        })}
        {/* sombra interna nos cantos */}
        <path d={opening} fill="none" stroke="#1a0a0f" strokeWidth="10" opacity="0.35" />
      </g>

      {/* Lábios */}
      <path
        d="M58 141 C 100 98, 176 80, 222 94 C 231 88, 249 88, 258 94 C 304 80, 380 98, 422 141 C 356 109, 124 109, 58 141 Z"
        fill={`url(#lipU-${uid})`}
      />
      <path
        d="M58 141 C 140 223, 340 223, 422 141 C 392 222, 316 266, 240 266 C 164 266, 88 222, 58 141 Z"
        fill={`url(#lipL-${uid})`}
      />
      <path d="M170 238 C 205 250, 275 250, 310 238" stroke="#fff" strokeOpacity="0.22" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M196 98 C 214 93, 228 96, 236 100" stroke="#fff" strokeOpacity="0.16" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  )
}
