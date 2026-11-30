import { useId } from 'react'
import { TOOTH_PATH } from '@/components/brand/ToothMark'
import { cn } from '@/lib/utils'

/**
 * Ilustrações em linha dourada, uma por tratamento (SVG leve, sem imagens).
 * Desenhadas num quadro 400×400; o dente é o mesmo emblema da marca.
 */
export function TreatmentArt({ slug, className }: { slug: string; className?: string }) {
  const uid = useId().replace(/:/g, '')
  const gold = `g-${uid}`
  const pearl = `p-${uid}`
  const glow = `w-${uid}`

  const tooth = (x: number, y: number, s: number, extra?: { fill?: string; stroke?: string; opacity?: number }) => (
    <path
      d={TOOTH_PATH}
      transform={`translate(${x} ${y}) scale(${s})`}
      fill={extra?.fill ?? `url(#${pearl})`}
      stroke={extra?.stroke ?? `url(#${gold})`}
      strokeWidth={2.2 / s}
      strokeLinejoin="round"
      opacity={extra?.opacity ?? 1}
    />
  )

  const sparkle = (x: number, y: number, r: number) => (
    <path
      d={`M${x} ${y - r}c${r * 0.08} ${r * 0.62} ${r * 0.38} ${r * 0.92} ${r} ${r}c-${r * 0.62} ${r * 0.08}-${r * 0.92} ${r * 0.38}-${r} ${r}c-${r * 0.08}-${r * 0.62}-${r * 0.38}-${r * 0.92}-${r}-${r}c${r * 0.62}-${r * 0.08} ${r * 0.92}-${r * 0.38} ${r}-${r}Z`}
      fill={`url(#${gold})`}
    />
  )

  const caption = (x: number, y: number, text: string, anchor: 'start' | 'middle' | 'end' = 'middle') => (
    <text x={x} y={y} textAnchor={anchor} fill="#C9A86A" fontSize="11" fontWeight={700} letterSpacing="2.4" fontFamily="Manrope Variable, Manrope, sans-serif">
      {text}
    </text>
  )

  let art: React.ReactNode
  switch (slug) {
    case 'lentes-de-contato-dental':
      art = (
        <>
          {tooth(118, 92, 2.6)}
          {/* a lente: uma casca finíssima se encaixando na face do dente */}
          <path
            d={TOOTH_PATH}
            transform="translate(146 74) scale(2.6)"
            fill="rgb(255 255 255 / 0.07)"
            stroke={`url(#${gold})`}
            strokeWidth={1.3 / 2.6}
            strokeDasharray="2.5 2"
          />
          <path d="M296 120 L336 120 M296 132 L336 132" stroke="#C9A86A" strokeWidth="1.2" />
          {caption(316, 108, '0,3 MM')}
          {sparkle(110, 112, 14)}
          {sparkle(300, 300, 8)}
        </>
      )
      break
    case 'facetas-em-resina':
      art = (
        <>
          {tooth(118, 84, 2.6)}
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M${150 + i * 6} ${150 + i * 26} C ${190} ${130 + i * 26}, ${230} ${130 + i * 26}, ${266 - i * 6} ${150 + i * 26}`}
              fill="none"
              stroke={`url(#${gold})`}
              strokeWidth={2.4 - i * 0.5}
              strokeLinecap="round"
              opacity={1 - i * 0.25}
            />
          ))}
          <path d="M300 92 L340 52" stroke="#C9A86A" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="296" cy="96" r="5" fill={`url(#${gold})`} />
          {caption(200, 350, 'CAMADA POR CAMADA')}
        </>
      )
      break
    case 'restauracoes-indiretas':
      art = (
        <>
          {tooth(118, 92, 2.6)}
          <path d="M168 132 L232 132 L246 170 L200 196 L154 170 Z" fill="none" stroke="#C9A86A" strokeWidth="1.2" strokeDasharray="4 4" />
          <path d="M178 76 L242 76 L256 114 L210 140 L164 114 Z" fill={`url(#${gold})`} opacity="0.92" />
          <path d="M210 140 L210 160" stroke="#C9A86A" strokeWidth="1.2" strokeDasharray="2 3" />
          {caption(200, 350, 'ENCAIXE SOB MEDIDA')}
        </>
      )
      break
    case 'clareamento-dental': {
      const shades = ['#D9C08A', '#E3CF9E', '#ECDDB6', '#F3EAD0', '#F9F4E6', '#FFFFFF']
      art = (
        <>
          {shades.map((c, i) => (
            <path key={c} d={TOOTH_PATH} transform={`translate(${52 + i * 50} 150) scale(0.66)`} fill={c} stroke="#C9A86A" strokeWidth={1.6 / 0.66} />
          ))}
          <path d="M70 232 L330 232" stroke={`url(#${gold})`} strokeWidth="1.4" />
          <path d="M322 226 L332 232 L322 238" fill="none" stroke="#C9A86A" strokeWidth="1.4" />
          {caption(70, 258, 'A3', 'start')}
          {caption(330, 258, 'BL1', 'end')}
          {sparkle(318, 116, 16)}
          {sparkle(288, 92, 7)}
        </>
      )
      break
    }
    case 'ortodontia':
      art = (
        <>
          {[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((p) => {
            const x = 200 + p * 52
            const y = 150 + Math.abs(p) * Math.abs(p) * 5
            return (
              <g key={p}>
                <path d={TOOTH_PATH} transform={`translate(${x - 24} ${y}) scale(0.75)`} fill={`url(#${pearl})`} stroke="#C9A86A" strokeWidth={1.6 / 0.75} />
                <rect x={x - 8} y={y + 16} width="16" height="12" rx="2.5" fill={`url(#${gold})`} />
              </g>
            )
          })}
          <path d="M62 182 Q200 152 338 182" fill="none" stroke="#E6D1A1" strokeWidth="1.6" transform="translate(0 4)" />
          {caption(200, 300, 'ALINHAMENTO')}
        </>
      )
      break
    case 'implantes-dentarios':
      art = (
        <>
          <path d="M150 62 C150 40 170 28 200 28 C230 28 250 40 250 62 C250 92 238 118 230 136 L170 136 C162 118 150 92 150 62 Z" fill={`url(#${pearl})`} stroke={`url(#${gold})`} strokeWidth="2.2" />
          <rect x="186" y="140" width="28" height="22" rx="3" fill={`url(#${gold})`} />
          <path d="M180 166 L220 166 L214 330 Q200 346 186 330 Z" fill="none" stroke={`url(#${gold})`} strokeWidth="2" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M${178 + i * 0.7} ${184 + i * 18} L${222 - i * 0.7} ${176 + i * 18}`} stroke="#C9A86A" strokeWidth="1.6" strokeLinecap="round" />
          ))}
          {caption(300, 250, 'TITÂNIO', 'start')}
          <path d="M226 246 L292 246" stroke="#C9A86A" strokeWidth="1" />
        </>
      )
      break
    case 'limpeza-e-prevencao':
      art = (
        <>
          <path d="M200 46 L296 82 L296 176 C296 248 250 300 200 324 C150 300 104 248 104 176 L104 82 Z" fill="none" stroke={`url(#${gold})`} strokeWidth="1.8" />
          {tooth(146, 116, 1.7)}
          {sparkle(270, 118, 12)}
          {sparkle(136, 262, 8)}
          {caption(200, 362, 'PREVENÇÃO')}
        </>
      )
      break
    case 'cirurgia-ortognatica':
      art = (
        <>
          {Array.from({ length: 7 }, (_, i) => (
            <path key={`v${i}`} d={`M${80 + i * 40} 40 L${80 + i * 40} 360`} stroke="rgb(201 168 106 / 0.16)" strokeWidth="1" />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <path key={`h${i}`} d={`M60 ${60 + i * 40} L340 ${60 + i * 40}`} stroke="rgb(201 168 106 / 0.16)" strokeWidth="1" />
          ))}
          <path
            d="M168 40 C176 88 182 112 214 150 C222 160 214 168 204 170 C212 184 210 192 198 198 C210 208 208 222 194 226 C204 240 212 262 206 290 C200 320 178 336 150 340"
            fill="none"
            stroke={`url(#${gold})`}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path d="M240 262 C262 250 270 236 268 214" fill="none" stroke="#E6D1A1" strokeWidth="1.4" strokeDasharray="4 4" />
          <path d="M262 220 L268 212 L274 221" fill="none" stroke="#E6D1A1" strokeWidth="1.4" />
          {caption(292, 300, '3D', 'start')}
        </>
      )
      break
    default:
      art = tooth(118, 92, 2.6)
  }

  return (
    <svg viewBox="0 0 400 400" className={cn('h-auto w-full', className)} aria-hidden="true">
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1E2BB" />
          <stop offset="0.45" stopColor="#C9A86A" />
          <stop offset="1" stopColor="#9C7C45" />
        </linearGradient>
        <radialGradient id={pearl} cx="0.35" cy="0.25" r="0.9">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#F2ECDF" />
          <stop offset="1" stopColor="#D9CDB4" />
        </radialGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="rgb(201 168 106 / 0.22)" />
          <stop offset="1" stopColor="rgb(201 168 106 / 0)" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="190" fill={`url(#${glow})`} />
      {art}
    </svg>
  )
}
