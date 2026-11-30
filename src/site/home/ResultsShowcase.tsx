import { useState } from 'react'
import { Reveal, SplitReveal } from '@/site/motion/reveal'
import { SiteLink } from '@/site/motion/PageTransition'
import { CaseCompare } from '@/site/ui/CaseCompare'
import { RESULT_CASES } from '@/data/results'
import { photo } from '@/lib/photos'
import { cn } from '@/lib/utils'

const FEATURED = ['caso-6', 'caso-2', 'caso-3', 'caso-4']
const CASES = FEATURED.map((id) => RESULT_CASES.find((c) => c.id === id)!).filter(Boolean)
const HAS_PHOTOS = CASES.some((c) => photo(c.before) && photo(c.after))
const LABELS: Record<string, string> = { lentes: 'Lentes', facetas: 'Facetas', clareamento: 'Clareamento', ortodontia: 'Ortodontia', reabilitacao: 'Reabilitação' }

/** Resultados: comparador grande (arraste) + abas para trocar de caso. */
export function ResultsShowcase() {
  const [current, setCurrent] = useState(0)
  const item = CASES[current]

  return (
    <section data-scene-cover className="relative bg-pearl py-24 text-navy-900 sm:py-36" aria-labelledby="resultados-titulo">
      <div className="site-container">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <Reveal y={16} className="flex items-center gap-4">
              <span aria-hidden className="h-px w-10 bg-[var(--gold-ink)]" />
              <span className="label-caps text-[var(--gold-ink)]">Resultados</span>
            </Reveal>
            <SplitReveal id="resultados-titulo" className="display-l mt-7">
              Resultados que <em className="text-[var(--gold-ink)]">falam por si.</em>
            </SplitReveal>
          </div>
          <Reveal y={24} className="max-w-md lg:justify-self-end">
            <p className="text-navy-900/65">
              Arraste a linha para comparar o antes e o depois. Cada caso é planejado de forma individual, respeitando o rosto e o
              desejo de cada paciente.
            </p>
            <SiteLink to="/resultados" className="link-u mt-5 inline-flex items-center gap-2 font-semibold text-[var(--gold-ink)]">
              Ver todos os resultados →
            </SiteLink>
          </Reveal>
        </div>

        <Reveal y={50} className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-8 sm:mt-20 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.55fr)] lg:items-center lg:gap-14">
          <div key={item.id} className="case-swap min-w-0">
            <CaseCompare item={item} hint={current === 0} />
          </div>
          <div className="min-w-0">
            <p className="label-caps text-[0.62rem] text-navy-900/45">
              Caso {String(current + 1).padStart(2, '0')} / {String(CASES.length).padStart(2, '0')}
            </p>
            <p className="mt-3 font-display text-[clamp(1.9rem,2.6vw,2.6rem)] leading-tight">{item.title}</p>
            <p className="mt-2 text-navy-900/60">{item.description}</p>
            <div
              className="no-scrollbar -mx-[var(--site-pad)] mt-7 flex gap-2 overflow-x-auto px-[var(--site-pad)] lg:mx-0 lg:flex-wrap lg:px-0"
              role="tablist"
              aria-label="Casos"
            >
              {CASES.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={i === current}
                  onClick={() => setCurrent(i)}
                  className={cn(
                    'shrink-0 rounded-full px-5 py-3 text-sm font-semibold transition-[background-color,color,scale] duration-500 active:scale-95',
                    i === current ? 'bg-navy-900 text-pearl' : 'bg-navy-900/[0.06] text-navy-900/70 hover:bg-navy-900/10',
                  )}
                >
                  {LABELS[c.category]}
                </button>
              ))}
            </div>
            {!HAS_PHOTOS && (
              <p className="mt-6 text-xs leading-relaxed text-navy-900/45">
                Ilustrações demonstrativas. Fotos reais de pacientes só são publicadas com autorização por escrito.
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
