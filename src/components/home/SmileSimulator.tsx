import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { ArrowRight, CalendarDays, Check, Info, MoveHorizontal, Ruler, Shuffle, Sparkles, Stethoscope, Sun, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SparkleIcon } from '@/components/brand/icons'
import { SpotlightCard } from '@/components/effects/Spotlight'
import { SparkleBurst } from '@/components/effects/SparkleBurst'
import { GoldItalic, SectionHeading } from '@/components/layout/SectionHeading'
import { Reveal } from '@/components/effects/Reveal'
import { SmileStage, type SmileParams } from '@/components/home/SmileStage'
import { TREATMENTS, findTreatment } from '@/data/treatments'
import { EASE_OUT_EXPO, haptic } from '@/lib/motion'
import { cn } from '@/lib/utils'

type ConcernId = 'manchas' | 'espacos' | 'tortos' | 'desgaste' | 'formato'

const CONCERNS: {
  id: ConcernId
  label: string
  icon: LucideIcon
  param: keyof SmileParams
  /** tratamentos relacionados, do mais ao menos indicado */
  treatments: string[]
}[] = [
  { id: 'manchas', label: 'Dentes amarelados ou manchados', icon: Sun, param: 'stain', treatments: ['clareamento-dental', 'lentes-de-contato-dental'] },
  { id: 'espacos', label: 'Espaços entre os dentes', icon: MoveHorizontal, param: 'gaps', treatments: ['facetas-em-resina', 'lentes-de-contato-dental', 'ortodontia'] },
  { id: 'tortos', label: 'Dentes tortos ou desalinhados', icon: Shuffle, param: 'crooked', treatments: ['ortodontia', 'lentes-de-contato-dental'] },
  { id: 'desgaste', label: 'Dentes desgastados ou quebrados', icon: Zap, param: 'worn', treatments: ['restauracoes-indiretas', 'lentes-de-contato-dental', 'facetas-em-resina'] },
  { id: 'formato', label: 'Formato ou tamanho irregular', icon: Ruler, param: 'uneven', treatments: ['lentes-de-contato-dental', 'facetas-em-resina'] },
]

/** Escala de cor inspirada na escala VITA (A3 = mais amarelado · BL1 = mais branco). */
const SHADES = ['A3', 'A2', 'A1', 'B1', 'BL3', 'BL2', 'BL1']

/**
 * Simulador interativo: o visitante marca o que o incomoda, vê o sorriso "de hoje",
 * alterna para "com tratamento" (os dentes se reorganizam em onda) e ajusta a cor.
 * No fim, recebe os tratamentos indicados com atalho para agendar.
 */
export function SmileSimulator() {
  const [selected, setSelected] = useState<Set<ConcernId>>(() => new Set(['manchas', 'espacos']))
  const [view, setView] = useState<'hoje' | 'resultado'>('hoje')
  const [shade, setShade] = useState(0.75)
  const [burst, setBurst] = useState(0)
  const [seenResult, setSeenResult] = useState(false)

  const params: SmileParams = useMemo(() => {
    if (view === 'resultado') return { stain: 0.35 * (1 - shade), gaps: 0, crooked: 0, worn: 0, uneven: 0 }
    const base: SmileParams = { stain: 0.22, gaps: 0, crooked: 0, worn: 0, uneven: 0 }
    for (const c of CONCERNS) if (selected.has(c.id)) base[c.param] = 1
    return base
  }, [view, shade, selected])

  // Pontua os tratamentos pelos problemas marcados (o primeiro de cada lista pesa mais)
  const recommendations = useMemo(() => {
    const score = new Map<string, number>()
    for (const c of CONCERNS) {
      if (!selected.has(c.id)) continue
      c.treatments.forEach((slug, i) => score.set(slug, (score.get(slug) ?? 0) + (3 - Math.min(i, 2))))
    }
    const ranked = [...score.entries()].sort((a, b) => b[1] - a[1]).map(([slug]) => findTreatment(slug)!)
    return ranked.length ? ranked.slice(0, 3) : [findTreatment('limpeza-e-prevencao')!, TREATMENTS[0]]
  }, [selected])

  function toggle(id: ConcernId) {
    haptic(8)
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    setView('hoje') // mostra o "antes" para a pessoa ver o problema que marcou
  }

  function showResult() {
    if (view === 'resultado') return
    setView('resultado')
    setSeenResult(true)
    setBurst((b) => b + 1)
    haptic([10, 30, 14])
  }

  function selectView(value: 'hoje' | 'resultado') {
    if (value === 'resultado') return showResult()
    setView('hoje')
    haptic(8)
  }

  const shadeName = SHADES[Math.round(shade * (SHADES.length - 1))]
  const top = recommendations[0]

  return (
    <section className="relative overflow-x-clip py-24 sm:py-32">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_30%_50%,rgb(201_168_106/0.09),transparent_70%)]" />
      <div className="container-lux relative">
        <SectionHeading
          eyebrow="Simulador interativo"
          title={
            <>
              Monte o seu <GoldItalic>novo sorriso</GoldItalic>
            </>
          }
          description="Marque o que te incomoda hoje, veja a transformação acontecer e descubra quais tratamentos combinam com você."
        />

        <div className="mt-14 grid items-start gap-6 lg:mt-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8">
          {/* Palco do sorriso (min-w-0: o item do grid pode encolher no celular) */}
          <Reveal className="min-w-0">
            <SpotlightCard className="border-gold-gradient overflow-hidden rounded-[2rem] bg-navy-800/60 p-3 shadow-lux-lg sm:p-4">
              {/* Antes × depois (controle segmentado) */}
              <div className="relative grid grid-cols-2 gap-1 rounded-full border border-gold/20 bg-navy-950/60 p-1" role="radiogroup" aria-label="Visualização">
                {(
                  [
                    ['hoje', 'Seu sorriso hoje'],
                    ['resultado', 'Com tratamento'],
                  ] as const
                ).map(([value, label]) => {
                  const active = view === value
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => selectView(value)}
                      className={cn(
                        'relative isolate flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-full px-2 text-[12.5px] font-semibold transition-[color,scale] duration-500 ease-lux active:scale-[0.97] sm:gap-2 sm:text-sm',
                        active ? 'text-navy' : 'text-pearl/70 hover:text-pearl',
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="smile-view"
                          className="absolute inset-0 -z-10 rounded-full bg-gold-gradient shadow-[0_8px_24px_-8px_rgb(201_168_106/0.8)]"
                          transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                        />
                      )}
                      {/* Convite pulsante até a pessoa ver o resultado pela primeira vez */}
                      {value === 'resultado' && !seenResult && (
                        <span aria-hidden className="absolute inset-0 -z-20 animate-pulse-ring rounded-full border border-gold/70" />
                      )}
                      {value === 'resultado' && <Sparkles className="size-4" />}
                      {label}
                    </button>
                  )
                })}
              </div>

              <div className="relative mt-3 aspect-[16/10] overflow-hidden rounded-[1.4rem]">
                <SmileStage params={params} glow={view === 'resultado'} />
                <SparkleBurst burstKey={burst} count={16} radius={170} />
                <AnimatePresence>
                  {view === 'resultado' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="pointer-events-none absolute inset-0"
                    >
                      {[
                        ['left-[38%] top-[44%]', 'size-4', '0s'],
                        ['left-[56%] top-[40%]', 'size-3', '0.6s'],
                        ['left-[66%] top-[47%]', 'size-2.5', '1.2s'],
                      ].map(([pos, size, delay]) => (
                        <SparkleIcon key={pos} className={cn('absolute animate-twinkle text-white', pos, size)} style={{ animationDelay: delay }} />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
                <span className="absolute bottom-3 left-3 rounded-full bg-navy-950/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-pearl/60 backdrop-blur">
                  Simulação ilustrativa
                </span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={view}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-3 top-3 rounded-full border border-gold/30 bg-navy-950/70 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.2em] text-gold-light backdrop-blur"
                  >
                    {view === 'hoje' ? 'Hoje' : 'Depois'}
                  </motion.span>
                </AnimatePresence>
              </div>

              {/* Cor dos dentes (só no resultado) */}
              <AnimatePresence initial={false}>
                {view === 'resultado' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                    className="overflow-hidden"
                  >
                    <div className="px-2 pb-2 pt-5 sm:px-3">
                      <div className="flex items-center justify-between gap-3">
                        <label htmlFor="shade" className="text-sm font-semibold text-pearl/85">
                          Cor dos dentes
                        </label>
                        <span className="inline-flex items-center gap-2 rounded-full border border-gold/25 px-3 py-1 text-xs font-bold text-gold-light">
                          <span className="size-3 rounded-full border border-white/40" style={{ background: `color-mix(in oklab, #fbf8f2 ${Math.round(shade * 100)}%, #e3cc94)` }} />
                          Tom {shadeName}
                        </span>
                      </div>
                      <input
                        id="shade"
                        type="range"
                        min={0}
                        max={1}
                        step={0.01}
                        value={shade}
                        onChange={(e) => setShade(Number(e.target.value))}
                        className="range-gold mt-4 w-full"
                        aria-valuetext={`Tom ${shadeName}`}
                      />
                      <div className="mt-2 flex justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        <span>Natural</span>
                        <span>Ultra branco</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </SpotlightCard>
          </Reveal>

          {/* Controles e recomendações */}
          <Reveal delay={0.1} className="flex min-w-0 flex-col gap-6">
            <div>
              <p className="eyebrow">1 · O que te incomoda?</p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {CONCERNS.map((c) => {
                  const on = selected.has(c.id)
                  const Icon = c.icon
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(c.id)}
                      className={cn(
                        'group inline-flex items-center gap-2.5 rounded-full border px-4 py-2.5 text-[13.5px] font-semibold transition-[color,background-color,border-color,box-shadow,scale] duration-500 ease-lux active:scale-[0.96]',
                        on
                          ? 'border-gold bg-gold/15 text-gold-light shadow-[0_0_0_1px_rgb(201_168_106/0.35),0_10px_30px_-14px_rgb(201_168_106/0.7)]'
                          : 'border-gold/20 bg-white/[0.02] text-pearl/75 hover:border-gold/50 hover:text-pearl',
                      )}
                    >
                      <span
                        className={cn(
                          'grid size-5 place-items-center rounded-full transition-colors duration-500',
                          on ? 'bg-gold-gradient text-navy' : 'border border-pearl/25 text-gold/80',
                        )}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {on ? (
                            <motion.span key="on" initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 22 }}>
                              <Check className="size-3" strokeWidth={3} />
                            </motion.span>
                          ) : (
                            <motion.span key="off" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                              <Icon className="size-3" />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </span>
                      {c.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <SpotlightCard className="border-gold-gradient glass rounded-[1.75rem] p-6 shadow-lux-md sm:p-7">
              <p className="eyebrow">2 · Indicados para você</p>
              <motion.ul layout className="mt-5 flex flex-col gap-2.5">
                <AnimatePresence initial={false} mode="popLayout">
                  {recommendations.map((t, i) => {
                    const Icon = t.icon
                    return (
                      <motion.li
                        key={t.slug}
                        layout
                        initial={{ opacity: 0, scale: 0.96, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                      >
                        <Link
                          to={`/agendamento?tratamento=${t.slug}`}
                          className="group flex items-center gap-4 rounded-2xl border border-gold/15 bg-white/[0.03] p-3.5 transition-[border-color,background-color,translate,scale] duration-500 ease-lux hover:-translate-y-0.5 hover:border-gold/50 hover:bg-white/[0.05] active:scale-[0.98]"
                        >
                          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold-gradient text-navy">
                            <Icon className="size-5" strokeWidth={1.7} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-display text-xl font-semibold leading-tight text-pearl">
                              {t.name}
                              {i === 0 && selected.size > 0 && (
                                <span className="rounded-full bg-gold/15 px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-[0.14em] text-gold-light">
                                  Mais indicado
                                </span>
                              )}
                            </span>
                            <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">{t.short}</span>
                          </span>
                          <ArrowRight className="size-4 shrink-0 text-gold transition-transform duration-500 ease-lux group-hover:translate-x-1" />
                        </Link>
                      </motion.li>
                    )
                  })}
                </AnimatePresence>
              </motion.ul>
              {selected.size === 0 && (
                <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <Stethoscope className="size-3.5 text-gold" />
                  Sem queixas? Uma avaliação e a limpeza em dia mantêm o sorriso saudável.
                </p>
              )}
              <Button asChild size="lg" className="mt-6 w-full">
                <Link to={`/agendamento?tratamento=${top.slug}`}>
                  <CalendarDays />
                  Agendar avaliação
                </Link>
              </Button>
              <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <Info className="mt-0.5 size-3.5 shrink-0 text-gold" />
                Simulação ilustrativa para orientar. O plano de tratamento ideal é definido na avaliação com o Dr. Klefeson.
              </p>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
