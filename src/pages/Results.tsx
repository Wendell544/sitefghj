import { useState } from 'react'
import { Reveal } from '@/site/motion/reveal'
import { SiteLink } from '@/site/motion/PageTransition'
import { PageIntro } from '@/site/ui/PageIntro'
import { CaseCompare } from '@/site/ui/CaseCompare'
import { RESULT_CASES, RESULT_CATEGORIES, type ResultCategory } from '@/data/results'
import { useSeo } from '@/hooks/useSeo'
import { photo } from '@/lib/photos'
import { cn } from '@/lib/utils'

/** Tratamento sugerido no "quero um resultado assim" */
const TREATMENT_FOR: Record<ResultCategory, string> = {
  lentes: 'lentes-de-contato-dental',
  facetas: 'facetas-em-resina',
  clareamento: 'clareamento-dental',
  ortodontia: 'ortodontia',
  reabilitacao: 'restauracoes-indiretas',
}

const HAS_PHOTOS = RESULT_CASES.some((c) => photo(c.before) && photo(c.after))

export default function Results() {
  useSeo('/resultados')
  const [filter, setFilter] = useState<ResultCategory | 'todos'>('todos')
  const cases = filter === 'todos' ? RESULT_CASES : RESULT_CASES.filter((c) => c.category === filter)

  return (
    <div data-page="/resultados">
      <PageIntro
        label="Resultados"
        title={
          <>
            Transformações que <em className="text-gold">falam por si.</em>
          </>
        }
        description="Arraste a linha de cada caso para comparar o antes e o depois. Cada plano é individual e respeita o rosto de cada paciente."
      />

      <section data-scene-cover className="bg-pearl py-16 text-navy-900 sm:py-24" aria-label="Casos">
        <div className="site-container">
          <div className="no-scrollbar -mx-[var(--site-pad)] flex gap-2 overflow-x-auto px-[var(--site-pad)] sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filtrar por tratamento">
            {RESULT_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={filter === c.id}
                onClick={() => setFilter(c.id)}
                className={cn(
                  'shrink-0 rounded-full px-5 py-3 text-sm font-semibold transition-[background-color,color,scale] duration-500 active:scale-95',
                  filter === c.id ? 'bg-navy-900 text-pearl' : 'bg-navy-900/[0.06] text-navy-900/70 hover:bg-navy-900/10',
                )}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div key={filter} className="case-swap mt-10 grid gap-x-8 gap-y-14 sm:mt-14 lg:grid-cols-2">
            {cases.map((item, i) => (
              <article key={item.id}>
                <CaseCompare item={item} hint={i === 0} />
                <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="font-display text-[clamp(1.6rem,2.4vw,2.2rem)] leading-tight">{item.title}</h2>
                    <p className="mt-1 max-w-md text-navy-900/60">{item.description}</p>
                  </div>
                  <SiteLink to={`/agendamento?tratamento=${TREATMENT_FOR[item.category]}`} className="link-u text-sm font-semibold text-[var(--gold-ink)]">
                    Quero um resultado assim →
                  </SiteLink>
                </div>
              </article>
            ))}
          </div>

          <Reveal y={20} className="mt-16 max-w-2xl text-sm leading-relaxed text-navy-900/50">
            {HAS_PHOTOS
              ? 'Fotos publicadas com autorização por escrito dos pacientes (Resolução CFO 196/2019). Resultados variam de pessoa para pessoa.'
              : 'Ilustrações demonstrativas. As fotos reais dos casos entram aqui somente com autorização por escrito dos pacientes (Resolução CFO 196/2019). Resultados variam de pessoa para pessoa.'}
          </Reveal>
        </div>
      </section>
    </div>
  )
}
