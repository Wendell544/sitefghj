import { useEffect, useId, useRef, type CSSProperties } from 'react'
import { useSmoothScroll } from '@/site/motion/SmoothScroll'
import { ScrollTrigger } from '@/site/motion/gsap'
// O mesmo componente independente de /orbita (zero dependências), só com o conteúdo da clínica
import '../../../orbita/orbita.css'
import './orbit-clinic.css'
import { mount } from '../../../orbita/orbita.js'

/** Chão e altura da órbita de 100% no viewBox 1000×640 (iguais aos de orbita.js) */
const G = 500
const MAX = 470

/**
 * A jornada do paciente é uma órbita: depois do resultado vem o cuidado — e o retorno
 * leva de volta ao começo. A mais alta (Prévia) é o instante em que tudo faz sentido.
 */
const STAGES = [
  { name: 'Escuta', h: 60, text: 'Uma conversa sem pressa sobre o que você deseja.' },
  { name: 'Desenho', h: 70, text: 'Exame, fotos e um plano feito para o seu rosto.' },
  { name: 'Prévia', h: 100, text: 'O instante em que o novo sorriso faz sentido.' },
  { name: 'Arte', h: 75, text: 'Cada etapa com técnica precisa e conforto.' },
  { name: 'Retorno', h: 65, text: 'Revisões que fazem durar — e voltam ao começo.' },
]

const PARAMS = {
  '--orbita-c1': '#f4e6c2',
  '--orbita-c2': '#c9a86a',
  '--orbita-c3': '#9c7c45',
  '--orbita-bg': '#0b0f1a',
  '--orbita-fg': '#f5f1e8',
  '--orbita-vh': '100vh',
} as CSSProperties

export function Orbit() {
  const ref = useRef<HTMLElement>(null)
  const scroll = useSmoothScroll()
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const id = (name: string) => `orbita-${name}-${uid}`

  // Liga a Órbita; os cliques usam a mesma rolagem suave do site
  useEffect(() => mount(ref.current, (y) => scroll.scrollTo(y)), [scroll])

  // Enquanto a seção está presa na tela, o botão do WhatsApp (celular) sai da frente dos cartões
  useEffect(() => {
    const root = document.documentElement
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top top',
      end: 'bottom bottom',
      onToggle: (self) => root.classList.toggle('stage-active', self.isActive),
    })
    return () => {
      st.kill()
      root.classList.remove('stage-active')
    }
  }, [])

  return (
    <section ref={ref} data-scene="orbit" className="orbita orbita--clinic is-live" aria-labelledby={id('t')} style={PARAMS}>
      <div className="orbita__stage">
        <span className="orbita__word" aria-hidden="true">
          Sorriso
        </span>
        <header className="orbita__head">
          <p className="orbita__kicker">Como funciona</p>
          <h2 className="orbita__title" id={id('t')}>
            Sua jornada é uma <em>órbita.</em>
          </h2>
        </header>
        <div className="orbita__frame">
          <svg className="orbita__svg" viewBox="0 0 1000 640" aria-hidden="true" focusable="false" data-cursor="Tocar">
            <defs>
              <linearGradient id={id('g')} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" style={{ stopColor: 'var(--orbita-c1)' }} />
                <stop offset=".5" style={{ stopColor: 'var(--orbita-c2)' }} />
                <stop offset="1" style={{ stopColor: 'var(--orbita-c3)' }} />
              </linearGradient>
              <radialGradient id={id('p')}>
                <stop offset="0" style={{ stopColor: 'var(--orbita-c2)' }} stopOpacity=".55" />
                <stop offset="1" style={{ stopColor: 'var(--orbita-c2)' }} stopOpacity="0" />
              </radialGradient>
              <linearGradient id={id('f')} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <mask id={id('m')} maskUnits="userSpaceOnUse" x="0" y={G} width="1000" height="140">
                <rect x="0" y={G} width="1000" height="140" fill={`url(#${id('f')})`} />
              </mask>
            </defs>
            <g fill="none" stroke="#fff" strokeOpacity=".2">
              <line className="o-ground" x1="0" y1={G} x2="1000" y2={G} />
              {STAGES.map((s, i) => {
                const x = 100 + 200 * i
                const ry = (s.h * MAX) / 200
                const cy = G - ry
                return (
                  <g key={s.name} className={i === 0 ? 'o-stage is-on' : 'o-stage'}>
                    <ellipse className="o-pool" cx={x} cy={G} rx="150" ry="26" fill={`url(#${id('p')})`} stroke="none" />
                    <g mask={`url(#${id('m')})`}>
                      <g transform="matrix(1 0 0 -1 0 1000)">
                        <ellipse className="o-ref" cx={x} cy={cy} rx="122" ry={ry} strokeOpacity=".12" />
                      </g>
                    </g>
                    <ellipse className="o-orb" cx={x} cy={cy} rx="122" ry={ry} />
                    <ellipse className="o-lit" cx={x} cy={cy} rx="122" ry={ry} pathLength={1} stroke={`url(#${id('g')})`} strokeOpacity="1" />
                    <text className="o-name" x={x} y={cy} textAnchor="middle" dominantBaseline="central" fill="currentColor" stroke="none">
                      {s.name}
                    </text>
                  </g>
                )
              })}
            </g>
          </svg>
        </div>
        <ul className="orbita__list">
          {STAGES.map((s, i) => (
            <li key={s.name} className={i === 0 ? 'orbita__item is-on' : 'orbita__item'} data-h={s.h}>
              <button className="orbita__card" type="button" aria-current={i === 0 ? 'step' : undefined}>
                <span className="orbita__num">0{i + 1}</span>
                <strong className="orbita__label">{s.name}</strong>
                <span className="orbita__desc">{s.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
