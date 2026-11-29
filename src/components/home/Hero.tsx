import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowDown, CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon, SparkleIcon } from '@/components/brand/icons'
import { FloatingElements, GoldDust } from '@/components/effects/FloatingElements'
import { EASE_LUX } from '@/components/effects/Reveal'
import { Eyebrow } from '@/components/layout/SectionHeading'
import { HeroVisual } from '@/components/home/HeroVisual'
import { CLINIC } from '@/lib/clinic'
import { formatNumber } from '@/lib/format'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'

const LINES = [
  { text: 'Seu novo sorriso,', gold: false },
  { text: 'esculpido com', gold: false },
  { text: 'excelência.', gold: true },
]

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-20">
      {/* Fundo */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_55%_60%_at_78%_38%,rgb(201_168_106/0.18),transparent_70%),radial-gradient(ellipse_50%_50%_at_8%_90%,rgb(64_84_140/0.18),transparent_70%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-[0.25] [background-image:linear-gradient(rgb(201_168_106/0.07)_1px,transparent_1px),linear-gradient(90deg,rgb(201_168_106/0.07)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]"
      />
      <FloatingElements preset="hero" className="-z-10" />
      <GoldDust count={30} className="-z-10" />

      <div className="container-lux grid items-center gap-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
        <div className="relative z-10 flex flex-col items-start">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE_LUX }}>
            <Eyebrow>
              <span className="tracking-[0.28em]">
                <span className="hidden sm:inline">Clínica Odontológica · </span>
                {CLINIC.cityState}
              </span>
            </Eyebrow>
          </motion.div>

          <h1 className="mt-7 text-[3.05rem] font-medium leading-[0.98] text-pearl min-[400px]:text-[3.4rem] sm:text-7xl xl:text-[5.6rem]">
            {LINES.map((line, i) => (
              <span key={line.text} className="block overflow-hidden pb-[0.08em]">
                <motion.span
                  className={line.gold ? 'text-gold-shimmer block pr-2 italic' : 'block'}
                  initial={{ y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.1, delay: 0.15 + i * 0.12, ease: EASE_LUX }}
                >
                  {line.text}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.55, ease: EASE_LUX }}
            className="mt-7 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Lentes de contato dental, facetas, clareamento e reabilitações planejadas nos mínimos detalhes pelo{' '}
            <span className="text-pearl">{CLINIC.doctor}</span> — para você conquistar um sorriso natural, harmônico e
            cheio de confiança.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.7, ease: EASE_LUX }}
            className="mt-9 flex w-full flex-col gap-3 min-[460px]:w-auto min-[460px]:flex-row"
          >
            <Button asChild size="lg">
              <Link to="/agendamento">
                <CalendarDays />
                Agendar avaliação
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={clinicWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-[18px] text-gold" />
                WhatsApp
              </a>
            </Button>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.95 }}
            className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-pearl/70"
          >
            <li>
              <strong className="font-display text-xl font-semibold text-gold-light">{CLINIC.stats.cases}+</strong> casos
              publicados
            </li>
            <SparkleIcon aria-hidden className="size-2.5 text-gold/70" />
            <li>
              <strong className="font-display text-xl font-semibold text-gold-light">
                {formatNumber(Math.floor(CLINIC.stats.followers / 100) * 100)}+
              </strong>{' '}
              seguidores
            </li>
            <SparkleIcon aria-hidden className="hidden size-2.5 text-gold/70 sm:block" />
            <li className="hidden sm:list-item">Seg. a sáb.</li>
          </motion.ul>
        </div>

        <HeroVisual />
      </div>

      <motion.a
        href="#numeros"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-pearl/50 transition hover:text-gold-light md:flex"
      >
        Descubra
        <span className="relative h-10 w-px overflow-hidden bg-pearl/15">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-gold-light"
            animate={{ y: ['-100%', '220%'] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
        <ArrowDown className="sr-only" />
      </motion.a>
    </section>
  )
}
