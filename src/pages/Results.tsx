import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { InstagramIcon } from '@/components/brand/icons'
import { PageHero } from '@/components/layout/PageHero'
import { GoldItalic } from '@/components/layout/SectionHeading'
import { Reveal } from '@/components/effects/Reveal'
import { ResultCompare } from '@/components/ResultCompare'
import { SpotlightCard } from '@/components/effects/Spotlight'
import { FinalCta } from '@/components/home/FinalCta'
import { RESULT_CASES, RESULT_CATEGORIES, type ResultCategory } from '@/data/results'
import { useSeo } from '@/hooks/useSeo'
import { CLINIC } from '@/lib/clinic'
import { photo } from '@/lib/photos'
import { cn } from '@/lib/utils'

export default function Results() {
  useSeo('/resultados')
  const [filter, setFilter] = useState<ResultCategory | 'todos'>('todos')
  const cases = RESULT_CASES.filter((c) => filter === 'todos' || c.category === filter)
  const allReal = RESULT_CASES.every((c) => photo(c.before) && photo(c.after))
  const categories = RESULT_CATEGORIES.filter(
    (cat) => cat.id === 'todos' || RESULT_CASES.some((c) => c.category === cat.id),
  )

  return (
    <>
      <PageHero
        eyebrow="Resultados"
        title={
          <>
            Transformações que <GoldItalic>inspiram</GoldItalic>
          </>
        }
        description="Arraste o divisor de cada imagem para comparar o antes e o depois. Cada caso é único e planejado para valorizar a beleza natural de quem sorri."
      />

      <section className="relative pb-24 sm:pb-32">
        <div className="container-lux">
          <Reveal className="flex justify-center">
            <div
              role="tablist"
              aria-label="Filtrar por tratamento"
              className="no-scrollbar -mx-5 flex max-w-[100vw] gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
            >
              {categories.map((cat) => {
                const active = filter === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(cat.id)}
                    className={cn(
                      'relative shrink-0 rounded-full border px-5 py-2.5 text-[13px] font-semibold transition-colors',
                      active ? 'border-transparent text-navy' : 'border-gold/25 text-pearl/75 hover:border-gold/60 hover:text-pearl',
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="results-filter"
                        className="absolute inset-0 rounded-full bg-gold-gradient"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative">{cat.label}</span>
                  </button>
                )
              })}
            </div>
          </Reveal>

          <motion.div layout className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {cases.map((item) => (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="border-gold-gradient group rounded-[1.75rem] bg-navy-800/50"
                >
                  <SpotlightCard className="rounded-[1.75rem] p-2.5">
                  <ResultCompare item={item} hint={false} className="[&>div]:rounded-[1.35rem]" />
                  <div className="px-4 pb-4 pt-5">
                    <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
                      {RESULT_CATEGORIES.find((c) => c.id === item.category)?.label}
                    </span>
                    <h2 className="mt-2 font-display text-2xl font-semibold text-pearl">{item.title}</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                  </div>
                  </SpotlightCard>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>

          <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-muted-foreground">
            Os resultados variam de acordo com cada caso e dependem de avaliação individual.{' '}
            {allReal
              ? 'Imagens publicadas com autorização dos pacientes.'
              : 'Imagens marcadas como “ilustração” são representações artísticas.'}
          </p>

          <Reveal className="mt-16">
            <div className="border-gold-gradient relative flex flex-col items-center gap-6 overflow-hidden rounded-[2rem] bg-gradient-to-r from-navy-700/60 via-navy-800/60 to-navy-700/60 px-6 py-12 text-center sm:flex-row sm:justify-between sm:px-12 sm:text-left">
              <div>
                <p className="eyebrow">@{CLINIC.instagramHandle}</p>
                <p className="mt-3 font-display text-3xl font-medium text-pearl sm:text-4xl">
                  Mais de <span className="text-gold-gradient italic">{CLINIC.stats.cases} casos</span> no Instagram
                </p>
              </div>
              <Button asChild size="lg">
                <a href={CLINIC.instagramUrl} target="_blank" rel="noopener noreferrer">
                  <InstagramIcon className="size-[18px]" />
                  Ver no Instagram
                </a>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      <FinalCta />
    </>
  )
}
