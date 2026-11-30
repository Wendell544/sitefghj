import { useId } from 'react'
import { cn } from '@/lib/utils'

/**
 * Sorriso ilustrado (8 dentes superiores) usado na história de transformação.
 * Cada dente tem: base perolada, camada de mancha, brilho e um grupo interno
 * [data-tooth] que o GSAP gira/desloca. A boca recorta os dentes (clipPath).
 *
 * O estado "antes" (manchas, desalinhamento, espaços e desgaste) é aplicado pelo
 * componente que anima — aqui o desenho é o sorriso final.
 */

type Kind = 'central' | 'lateral' | 'canine' | 'premolar'

const HALF: { kind: Kind; w: number; h: number }[] = [
  { kind: 'central', w: 88, h: 190 },
  { kind: 'lateral', w: 68, h: 168 },
  { kind: 'canine', w: 62, h: 182 },
  { kind: 'premolar', w: 54, h: 158 },
]

/** Estado "antes" de cada dente, da esquerda para a direita */
export const BEFORE = {
  rotate: [3, -7, 9, -4, 5, -9, 4, -2],
  y: [6, -9, 8, 3, -4, 11, -8, 4],
  x: [-17, -15, -12, -7, 7, 12, 15, 17],
  scaleY: [1, 0.93, 1, 0.9, 0.93, 1, 0.95, 1],
}

function toothPath(w: number, h: number, kind: Kind) {
  const hw = w / 2
  const r = Math.min(14, hw * 0.42)
  if (kind === 'canine') {
    return `M${-hw} ${-h}L${hw} ${-h}L${hw * 0.97} ${-r * 1.7}Q${hw * 0.62} ${-3} 0 0Q${-hw * 0.62} ${-3} ${-hw * 0.97} ${-r * 1.7}Z`
  }
  return `M${-hw} ${-h}L${hw} ${-h}L${hw * 0.96} ${-r}Q${hw * 0.92} 0 ${hw - r} 0L${-hw + r} 0Q${-hw * 0.92} 0 ${-hw * 0.96} ${-r}Z`
}

function layout() {
  const teeth: { cx: number; edge: number; w: number; h: number; kind: Kind }[] = []
  const gap = 3
  for (const side of [-1, 1]) {
    let cursor = 400 + side * (gap / 2)
    for (const t of HALF) {
      const cx = cursor + side * (t.w / 2)
      cursor = cx + side * (t.w / 2 + gap)
      const dx = cx - 400
      teeth.push({ cx, edge: 268 - 0.00118 * dx * dx, ...t })
    }
  }
  // esquerda → direita
  return teeth.sort((a, b) => a.cx - b.cx)
}

const TEETH = layout()

export function SmileMorph({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '')
  const enamel = `e-${uid}`
  const mouth = `m-${uid}`
  const gloss = `gl-${uid}`
  const stain = `st-${uid}`
  const MOUTH = 'M70 156C220 66 580 66 730 156C600 338 200 338 70 156Z'

  return (
    <svg viewBox="0 0 800 340" className={cn('h-auto w-full overflow-visible', className)} role="img" aria-label="Ilustração de um sorriso se transformando">
      <defs>
        <linearGradient id={enamel} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9E1D0" />
          <stop offset="0.55" stopColor="#FBF8F1" />
          <stop offset="1" stopColor="#F1EADB" />
        </linearGradient>
        <linearGradient id={stain} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B99555" />
          <stop offset="1" stopColor="#D9B97A" />
        </linearGradient>
        <radialGradient id={gloss} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <clipPath id={mouth}>
          <path d={MOUTH} />
        </clipPath>
      </defs>

      {/* interior da boca */}
      <path d={MOUTH} fill="#04060B" />
      <g clipPath={`url(#${mouth})`}>
        {TEETH.map((t, i) => (
          <g key={i} transform={`translate(${t.cx} ${t.edge})`}>
            <g data-tooth={i}>
              <path d={toothPath(t.w, t.h, t.kind)} fill={`url(#${enamel})`} stroke="rgb(60 48 30 / 0.35)" strokeWidth="1.5" />
              <path data-stain d={toothPath(t.w, t.h, t.kind)} fill={`url(#${stain})`} opacity="0" />
              <ellipse data-gloss cx={-t.w * 0.16} cy={-t.h * 0.42} rx={t.w * 0.16} ry={t.h * 0.12} fill={`url(#${gloss})`} opacity="0" />
            </g>
          </g>
        ))}
        {/* feixe de brilho final */}
        <rect data-sweep x="-160" y="40" width="90" height="300" fill={`url(#${gloss})`} opacity="0" transform="skewX(-18)" />
      </g>
      {/* contorno dos lábios */}
      <path d={MOUTH} fill="none" stroke="#C9A86A" strokeWidth="2" strokeLinejoin="round" />
      {[
        [250, 72, 10],
        [560, 64, 13],
        [690, 120, 7],
      ].map(([x, y, r], i) => (
        <path
          key={i}
          data-spark
          d={`M${x} ${y - r}c${r * 0.08} ${r * 0.62} ${r * 0.38} ${r * 0.92} ${r} ${r}c-${r * 0.62} ${r * 0.08}-${r * 0.92} ${r * 0.38}-${r} ${r}c-${r * 0.08}-${r * 0.62}-${r * 0.38}-${r * 0.92}-${r}-${r}c${r * 0.62}-${r * 0.08} ${r * 0.92}-${r * 0.38} ${r}-${r}Z`}
          fill="#E6D1A1"
          opacity="0"
        />
      ))}
    </svg>
  )
}
