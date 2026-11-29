import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, type PanInfo } from 'framer-motion'
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react'
import { InstagramIcon } from '@/components/brand/icons'
import { Reveal } from '@/components/effects/Reveal'
import { GoldItalic, SectionHeading } from '@/components/layout/SectionHeading'
import { TESTIMONIALS, TESTIMONIALS_ARE_SAMPLES } from '@/data/testimonials'
import { CLINIC } from '@/lib/clinic'
import { cn } from '@/lib/utils'

const AUTOPLAY_MS = 6500

const variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 80 : -80, scale: 0.98 }),
  center: { opacity: 1, x: 0, scale: 1 },
  exit: (dir: number) => ({ opacity: 0, x: dir > 0 ? -80 : 80, scale: 0.98 }),
}

export function Testimonials() {
  const [[index, direction], setState] = useState<[number, number]>([0, 0])
  const [paused, setPaused] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.4 })
  const total = TESTIMONIALS.length

  const paginate = useCallback(
    (dir: number) => setState(([i]) => [(i + dir + total) % total, dir]),
    [total],
  )

  // Avança sozinho; reinicia a contagem sempre que o slide muda (inclusive manualmente)
  useEffect(() => {
    if (paused || !inView || total < 2) return
    const id = window.setTimeout(() => setState([(index + 1) % total, 1]), AUTOPLAY_MS)
    return () => window.clearTimeout(id)
  }, [index, paused, inView, total])

  function onDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x < -60 || info.velocity.x < -400) paginate(1)
    else if (info.offset.x > 60 || info.velocity.x > 400) paginate(-1)
  }

  const t = TESTIMONIALS[index]
  if (!t) return null

  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_50%_45%_at_50%_55%,rgb(201_168_106/0.1),transparent_70%)]"
      />
      <div className="container-lux relative">
        <SectionHeading
          eyebrow="Depoimentos"
          title={
            <>
              Quem sorri com a Dental Clin, <GoldItalic>recomenda</GoldItalic>
            </>
          }
        />

        <Reveal className="mx-auto mt-14 max-w-4xl">
          <div
            ref={ref}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
            className="relative"
            role="region"
            aria-roledescription="carrossel"
            aria-label="Depoimentos de pacientes"
          >
            <div className="border-gold-gradient relative min-h-[340px] overflow-hidden rounded-[2rem] bg-gradient-to-b from-navy-700/50 to-navy-900/70 px-6 py-12 sm:min-h-[320px] sm:px-16 sm:py-14">
              <Quote aria-hidden className="absolute left-6 top-6 size-16 rotate-180 text-gold/15 sm:left-10 sm:top-8 sm:size-20" />
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.figure
                  key={index}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.35}
                  onDragEnd={onDragEnd}
                  className="relative flex cursor-grab flex-col items-center text-center active:cursor-grabbing"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} de ${total}`}
                >
                  <div className="flex gap-1 text-gold" aria-label="5 estrelas">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} className="size-4 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-6 text-balance font-display text-[1.6rem] font-medium italic leading-snug text-pearl sm:text-[2.1rem]">
                    “{t.text}”
                  </blockquote>
                  <figcaption className="mt-8">
                    <span className="block text-sm font-bold uppercase tracking-[0.2em] text-gold-light">{t.name}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{t.treatment}</span>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>

            <div className="mt-8 flex items-center justify-center gap-5">
              <button
                type="button"
                onClick={() => paginate(-1)}
                aria-label="Depoimento anterior"
                className="grid size-11 place-items-center rounded-full border border-gold/30 text-pearl transition hover:border-gold hover:bg-gold/10 hover:text-gold-light"
              >
                <ChevronLeft className="size-5" />
              </button>
              <div className="flex items-center gap-2">
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setState([i, i > index ? 1 : -1])}
                    aria-label={`Ir para o depoimento ${i + 1}`}
                    aria-current={i === index}
                    className={cn(
                      'h-1.5 rounded-full transition-all duration-500',
                      i === index ? 'w-8 bg-gold-gradient' : 'w-1.5 bg-pearl/25 hover:bg-pearl/50',
                    )}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => paginate(1)}
                aria-label="Próximo depoimento"
                className="grid size-11 place-items-center rounded-full border border-gold/30 text-pearl transition hover:border-gold hover:bg-gold/10 hover:text-gold-light"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>

            <div className="mt-8 flex flex-col items-center gap-2 text-center">
              <a
                href={CLINIC.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-gold-light hover:underline"
              >
                <InstagramIcon className="size-4" />
                Veja os relatos dos pacientes no Instagram
              </a>
              {TESTIMONIALS_ARE_SAMPLES && (
                <p className="text-[11px] text-muted-foreground/70">Depoimentos ilustrativos.</p>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
