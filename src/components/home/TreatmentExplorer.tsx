import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion, useInView, type PanInfo } from 'framer-motion'
import { ArrowRight, CalendarDays, Check, Pause, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SpotlightCard } from '@/components/effects/Spotlight'
import { GoldItalic, SectionHeading } from '@/components/layout/SectionHeading'
import { TREATMENTS } from '@/data/treatments'
import { EASE_OUT_EXPO, haptic, prefersReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

const AUTO_MS = 6500

/**
 * Explorador de tratamentos com abas animadas:
 *  - avança sozinho (barra de progresso em cada aba, estilo Apple) enquanto está na tela;
 *  - pausa ao passar o mouse, tocar ou focar; botão de pausar/continuar;
 *  - teclado (setas), clique e arraste lateral no celular para trocar.
 */
export function TreatmentExplorer() {
  const [active, setActive] = useState(0)
  const [hoverPause, setHoverPause] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const chipsRef = useRef<HTMLDivElement>(null)
  const inView = useInView(sectionRef, { amount: 0.35 })
  const reduce = prefersReducedMotion()
  const paused = hoverPause || userPaused || !inView || reduce
  const treatment = TREATMENTS[active]
  const Icon = treatment.icon

  const select = (index: number, feedback = true) => {
    const next = (index + TREATMENTS.length) % TREATMENTS.length
    setActive(next)
    if (feedback) haptic(8)
    // mantém o chip ativo visível na rolagem horizontal (celular)
    chipsRef.current?.querySelector<HTMLElement>(`[data-index="${next}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }

  // Avanço automático: reinicia a contagem a cada troca de aba
  useEffect(() => {
    if (paused) return
    const id = window.setTimeout(() => setActive((active + 1) % TREATMENTS.length), AUTO_MS)
    return () => window.clearTimeout(id)
  }, [active, paused])

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (['ArrowDown', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      select(active + 1)
    } else if (['ArrowUp', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault()
      select(active - 1)
    }
  }

  function onDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x < -60 || info.velocity.x < -450) select(active + 1)
    else if (info.offset.x > 60 || info.velocity.x > 450) select(active - 1)
  }

  return (
    <section ref={sectionRef} className="relative overflow-x-clip py-24 sm:py-32">
      <div className="container-lux">
        <SectionHeading
          eyebrow="Tratamentos"
          title={
            <>
              Explore cada <GoldItalic>detalhe</GoldItalic> do seu novo sorriso
            </>
          }
          description="Toque em um tratamento para conhecer como funciona, os benefícios e para quem é indicado."
        />

        <div
          className="mt-14 grid gap-6 lg:mt-20 lg:grid-cols-[minmax(280px,360px)_1fr] lg:gap-8"
          onMouseEnter={() => setHoverPause(true)}
          onMouseLeave={() => setHoverPause(false)}
          onFocusCapture={() => setHoverPause(true)}
          onBlurCapture={() => setHoverPause(false)}
        >
          {/* Abas (vertical no desktop, chips com rolagem no celular) */}
          <div
            ref={chipsRef}
            role="tablist"
            aria-label="Tratamentos"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
            className="no-scrollbar -mx-5 flex min-w-0 snap-x gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:px-0"
          >
            {TREATMENTS.map((t, i) => {
              const selected = i === active
              const TabIcon = t.icon
              return (
                <button
                  key={t.slug}
                  type="button"
                  role="tab"
                  id={`tab-${t.slug}`}
                  data-index={i}
                  aria-selected={selected}
                  aria-controls="treatment-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(i)}
                  className={cn(
                    'group relative isolate flex shrink-0 snap-start items-center gap-3 overflow-hidden rounded-2xl px-4 py-3 text-left transition-[color,scale] duration-500 ease-lux active:scale-[0.97] lg:w-full lg:py-3.5',
                    selected ? 'text-pearl' : 'text-pearl/60 hover:text-pearl',
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="treatment-tab"
                      className="glass absolute inset-0 -z-10 rounded-2xl border border-gold/30 shadow-lux-md"
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    />
                  )}
                  <span
                    className={cn(
                      'grid size-9 shrink-0 place-items-center rounded-xl border transition-colors duration-500',
                      selected ? 'border-transparent bg-gold-gradient text-navy' : 'border-gold/20 text-gold/80 group-hover:border-gold/50',
                    )}
                  >
                    <TabIcon className="size-[18px]" strokeWidth={1.7} />
                  </span>
                  <span className="whitespace-nowrap text-[14px] font-semibold lg:whitespace-normal">{t.name}</span>
                  {/* Progresso do avanço automático */}
                  {selected && (
                    <span aria-hidden className="absolute inset-x-4 bottom-1.5 h-[2px] overflow-hidden rounded-full bg-pearl/10">
                      <span
                        key={`${active}-${paused}`}
                        className="tab-progress block h-full rounded-full bg-gold-gradient"
                        data-paused={paused}
                        style={{ ['--tab-duration' as string]: `${AUTO_MS}ms` }}
                      />
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Painel do tratamento selecionado */}
          <SpotlightCard
            id="treatment-panel"
            role="tabpanel"
            aria-labelledby={`tab-${treatment.slug}`}
            className="border-gold-gradient glass relative min-h-[480px] min-w-0 overflow-hidden rounded-[2rem] shadow-lux-lg"
          >
            <div aria-hidden className="absolute -right-24 -top-24 size-80 rounded-full bg-gold/10 blur-3xl" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={treatment.slug}
                className="relative flex h-full flex-col p-7 sm:p-10"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={onDragEnd}
              >
                <div className="flex items-start justify-between gap-4">
                  {/* Orbe do ícone com anel girando */}
                  <div className="relative grid size-20 place-items-center sm:size-24">
                    <span aria-hidden className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-gold/40 motion-reduce:animate-none" />
                    <motion.span
                      className="grid size-14 place-items-center rounded-full bg-gold-gradient text-navy shadow-[0_0_40px_rgb(201_168_106/0.45)] sm:size-16"
                      initial={{ scale: 0.6, rotate: -20 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                    >
                      <Icon className="size-7" strokeWidth={1.6} />
                    </motion.span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-3xl italic text-gold/45">
                      {String(active + 1).padStart(2, '0')}
                      <span className="text-lg text-gold/30">/{String(TREATMENTS.length).padStart(2, '0')}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setUserPaused((v) => !v)}
                      aria-label={userPaused ? 'Continuar apresentação automática' : 'Pausar apresentação automática'}
                      className="grid size-9 place-items-center rounded-full border border-gold/25 text-pearl/70 transition-[scale,color,border-color] duration-300 ease-lux hover:border-gold hover:text-gold-light active:scale-[0.94]"
                    >
                      {userPaused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
                    </button>
                  </div>
                </div>

                <h3 className="mt-7 font-display text-[2.3rem] font-semibold leading-tight text-pearl sm:text-5xl">{treatment.name}</h3>
                <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-muted-foreground sm:text-[17px]">{treatment.description}</p>

                <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                  {treatment.benefits.map((b, i) => (
                    <motion.li
                      key={b}
                      className="flex items-start gap-3 text-[15px] text-pearl/85"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: 0.12 + i * 0.07, ease: EASE_OUT_EXPO }}
                    >
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold-gradient text-navy">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      {b}
                    </motion.li>
                  ))}
                </ul>

                <p className="mt-7 rounded-2xl border border-gold/15 bg-white/[0.03] px-4 py-3 text-sm leading-relaxed text-pearl/75">
                  <span className="mr-2 text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Indicado para</span>
                  {treatment.indications}
                </p>

                <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row">
                  <Button asChild size="lg">
                    <Link to={`/agendamento?tratamento=${treatment.slug}`}>
                      <CalendarDays />
                      Agendar este tratamento
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <Link to={`/tratamentos#${treatment.slug}`}>
                      Ver detalhes
                      <ArrowRight />
                    </Link>
                  </Button>
                </div>
                <p className="mt-4 text-center text-xs text-muted-foreground lg:hidden">Deslize para o lado para ver o próximo</p>
              </motion.div>
            </AnimatePresence>
          </SpotlightCard>
        </div>
      </div>
    </section>
  )
}
