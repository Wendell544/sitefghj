import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { Gem, HeartHandshake, ScanFace, Stethoscope } from 'lucide-react'
import { Eyebrow, GoldItalic, SectionHeading } from '@/components/layout/SectionHeading'
import { StaggerGroup, StaggerItem } from '@/components/effects/Reveal'
import { EASE_OUT_EXPO, haptic } from '@/lib/motion'
import { cn } from '@/lib/utils'

const STEPS: { title: string; text: string; detail: string; icon: LucideIcon }[] = [
  {
    title: 'Avaliação completa',
    text: 'Escutamos seus desejos e examinamos dentes, gengiva e mordida com toda a atenção que o seu sorriso merece.',
    detail: 'Conversa · exame clínico · fotografias',
    icon: Stethoscope,
  },
  {
    title: 'Planejamento do sorriso',
    text: 'Fotografias e planejamento estético personalizado para prever o resultado e decidir cada detalhe com você.',
    detail: 'Proporção · cor · formato · harmonia facial',
    icon: ScanFace,
  },
  {
    title: 'Execução precisa',
    text: 'Técnicas modernas e materiais de alta performance, com conforto, biossegurança e cuidado em cada etapa.',
    detail: 'Cerâmicas e resinas de alta performance',
    icon: Gem,
  },
  {
    title: 'Acompanhamento',
    text: 'Orientações e manutenções para que o seu novo sorriso permaneça bonito e saudável por muitos anos.',
    detail: 'Retornos · manutenção · cuidado contínuo',
    icon: HeartHandshake,
  },
]

/**
 * "Apresentação" guiada pela rolagem: o palco fica fixo (sticky) enquanto a pessoa rola,
 * cada etapa acende na sua vez, a linha dourada enche e o anel gira junto com o scroll.
 * Tudo com transform/opacity. Com "reduzir movimento", vira uma lista simples.
 */
export function Experience() {
  const sectionRef = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 300])
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1])

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const index = Math.min(STEPS.length - 1, Math.max(0, Math.floor(v * STEPS.length * 0.999)))
    setActive((prev) => (prev === index ? prev : index))
  })

  /** Clicar numa etapa rola até ela */
  function goTo(index: number) {
    const el = sectionRef.current
    if (!el) return
    haptic(8)
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + (span * (index + 0.5)) / STEPS.length, behavior: 'smooth' })
  }

  if (reduce) return <ExperienceStatic />

  const step = STEPS[active]
  const Icon = step.icon

  return (
    <section ref={sectionRef} className="relative border-y border-gold/10 bg-navy-950/50" style={{ height: `${STEPS.length * 80 + 20}svh` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pb-6 pt-20 lg:py-0">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_70%_50%,rgb(201_168_106/0.1),transparent_70%)]" />
        <div className="container-lux relative grid items-center gap-5 sm:gap-8 lg:grid-cols-[1fr_1fr] lg:gap-16">
          {/* Texto + etapas */}
          <div className="order-2 lg:order-1">
            <Eyebrow>A experiência Dental Clin</Eyebrow>
            <h2 className="mt-3 text-balance text-[1.9rem] font-medium leading-[1.05] text-pearl sm:mt-4 sm:text-5xl lg:text-[3.4rem]">
              Um cuidado pensado <GoldItalic>do início ao fim</GoldItalic>
            </h2>

            <ol className="relative mt-5 grid gap-0.5 pl-6 sm:mt-10 sm:gap-1">
              {/* trilho + progresso */}
              <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-gold/15" />
              <motion.span aria-hidden style={{ scaleY: progress }} className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-gold-gradient shadow-[0_0_10px_rgb(201_168_106/0.8)]" />
              {STEPS.map((s, i) => {
                const on = i === active
                return (
                  <li key={s.title} className="relative">
                    <span
                      aria-hidden
                      className={cn(
                        'absolute -left-6 top-[1.05rem] size-[15px] rounded-full border-2 transition-[background-color,border-color,scale] duration-500 ease-lux',
                        on ? 'scale-110 border-gold bg-gold shadow-[0_0_14px_rgb(201_168_106/0.9)]' : i < active ? 'border-gold bg-navy-900' : 'border-gold/30 bg-navy-900',
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={on ? 'step' : undefined}
                      className="w-full rounded-2xl px-3 py-2 text-left transition-[background-color,scale] duration-500 ease-lux hover:bg-white/[0.03] active:scale-[0.99] sm:py-3"
                    >
                      <span className={cn('flex items-baseline gap-3 transition-opacity duration-500', on ? 'opacity-100' : 'opacity-45')}>
                        <span className="font-display text-lg italic text-gold">{String(i + 1).padStart(2, '0')}</span>
                        <span className="font-display text-[1.35rem] font-semibold text-pearl sm:text-[1.75rem]">{s.title}</span>
                      </span>
                      {/* texto da etapa ativa abre com altura animada */}
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.span
                            className="block overflow-hidden"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                          >
                            <span className="block pb-1 pl-9 pt-1.5 text-[14px] leading-relaxed text-muted-foreground sm:pt-2 sm:text-[15px]">{s.text}</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>

          {/* Palco visual */}
          <div className="order-1 flex justify-center lg:order-2">
            <div className="relative grid size-40 place-items-center min-[400px]:size-48 sm:size-72 lg:size-[26rem]">
              <motion.div aria-hidden style={{ rotate: ringRotate }} className="absolute inset-0 rounded-full border border-dashed border-gold/35" />
              <motion.div aria-hidden style={{ rotate: ringRotate }} className="absolute inset-[12%]">
                <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-gold-light shadow-[0_0_16px_rgb(230_209_161/0.9)]" />
              </motion.div>
              <div aria-hidden className="absolute inset-[18%] rounded-full border border-gold/15" />
              <div aria-hidden className="absolute inset-[22%] rounded-full bg-gold/10 blur-2xl" />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={active}
                  className="relative flex flex-col items-center text-center"
                  initial={{ opacity: 0, scale: 0.7, rotate: -12 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 1.15, rotate: 8 }}
                  transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                >
                  <span className="pointer-events-none absolute -top-10 font-display text-[5.5rem] font-semibold italic leading-none text-gold/10 sm:-top-16 sm:text-[9rem] lg:text-[12rem]">
                    {String(active + 1).padStart(2, '0')}
                  </span>
                  <span className="relative grid size-16 place-items-center rounded-full bg-gold-gradient text-navy shadow-[0_0_60px_rgb(201_168_106/0.5)] sm:size-24 lg:size-28">
                    <Icon className="size-7 sm:size-9 lg:size-11" strokeWidth={1.5} />
                  </span>
                  <span className="relative mt-3 max-w-[13rem] text-[10px] font-bold uppercase tracking-[0.18em] text-gold-light sm:mt-5 sm:max-w-xs sm:text-xs sm:tracking-[0.2em]">
                    {step.detail}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Versão sem animação (prefers-reduced-motion) */
function ExperienceStatic() {
  return (
    <section className="relative border-y border-gold/10 bg-navy-950/50 py-24 sm:py-32">
      <div className="container-lux">
        <SectionHeading
          eyebrow="A experiência Dental Clin"
          title={
            <>
              Um cuidado pensado <GoldItalic>do início ao fim</GoldItalic>
            </>
          }
        />
        <StaggerGroup className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <StaggerItem key={s.title}>
              <span className="font-display text-xl italic text-gold">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-3 font-display text-[1.75rem] font-semibold text-pearl">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{s.text}</p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  )
}
