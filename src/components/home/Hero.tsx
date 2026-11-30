import { Link } from 'react-router'
import { motion, type Variants } from 'framer-motion'
import { ArrowDown, CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon, SparkleIcon } from '@/components/brand/icons'
import { FloatingElements, GoldDust } from '@/components/effects/FloatingElements'
import { Magnetic } from '@/components/effects/Magnetic'
import { RotatingWords } from '@/components/effects/RotatingWords'
import { useSpotlight } from '@/components/effects/Spotlight'
import { Eyebrow } from '@/components/layout/SectionHeading'
import { HeroVisual } from '@/components/home/HeroVisual'
import { useIntro } from '@/components/intro/IntroContext'
import { CLINIC } from '@/lib/clinic'
import { formatNumber } from '@/lib/format'
import { EASE_OUT_EXPO } from '@/lib/motion'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'

const WORDS = ['excelência.', 'arte.', 'precisão.', 'naturalidade.']

/* Entrada em cascata — só começa quando a apresentação de abertura termina */
const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.15 } },
}
const rise: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE_OUT_EXPO } },
}
const line: Variants = {
  hidden: { y: '110%' },
  show: { y: 0, transition: { duration: 1.1, ease: EASE_OUT_EXPO } },
}

export function Hero() {
  const { done } = useIntro()
  // Holofote suave que acompanha o cursor no fundo do hero
  const spotRef = useSpotlight<HTMLElement>(760)

  return (
    <section
      ref={spotRef}
      className="spot-card relative isolate flex min-h-[100svh] items-center overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-20"
    >
      {/* Fundo: auroras em movimento + grade + holofote do cursor */}
      <div aria-hidden className="absolute inset-0 -z-20 overflow-hidden">
        <div className="absolute -right-[10%] top-[8%] size-[55vmax] animate-aurora-1 rounded-full bg-[radial-gradient(circle,rgb(201_168_106/0.2),transparent_62%)] motion-reduce:animate-none" />
        <div className="absolute -left-[20%] bottom-[-25%] size-[60vmax] animate-aurora-2 rounded-full bg-[radial-gradient(circle,rgb(64_84_140/0.22),transparent_62%)] motion-reduce:animate-none" />
        <div className="absolute left-[30%] top-[-30%] size-[45vmax] animate-aurora-3 rounded-full bg-[radial-gradient(circle,rgb(230_209_161/0.08),transparent_60%)] motion-reduce:animate-none" />
        <div data-spot className="spot-blob" style={{ width: 760, height: 760 }} />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-[0.25] [background-image:linear-gradient(rgb(201_168_106/0.07)_1px,transparent_1px),linear-gradient(90deg,rgb(201_168_106/0.07)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]"
      />
      <FloatingElements preset="hero" className="-z-10" />
      <GoldDust count={30} className="-z-10" />

      <div className="container-lux grid items-center gap-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
        <motion.div
          className="relative z-10 flex flex-col items-start"
          variants={container}
          initial="hidden"
          animate={done ? 'show' : 'hidden'}
        >
          <motion.div variants={rise}>
            <Eyebrow>
              <span className="tracking-[0.28em]">
                <span className="hidden sm:inline">Clínica Odontológica · </span>
                {CLINIC.cityState}
              </span>
            </Eyebrow>
          </motion.div>

          <h1 className="mt-7 text-[3.05rem] font-medium leading-[0.98] text-pearl min-[400px]:text-[3.4rem] sm:text-7xl xl:text-[5.6rem]">
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span className="block" variants={line}>
                Seu novo sorriso,
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span className="block" variants={line}>
                esculpido com
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span className="block" variants={line}>
                <RotatingWords words={WORDS} active={done} wordClassName="text-gold-shimmer pr-2 italic" />
              </motion.span>
            </span>
          </h1>

          <motion.p variants={rise} className="mt-7 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            Lentes de contato dental, facetas, clareamento e reabilitações planejadas nos mínimos detalhes pelo{' '}
            <span className="text-pearl">{CLINIC.doctor}</span> — para você conquistar um sorriso natural, harmônico e
            cheio de confiança.
          </motion.p>

          <motion.div variants={rise} className="mt-9 flex w-full flex-col gap-3 min-[460px]:w-auto min-[460px]:flex-row">
            <Magnetic className="w-full min-[460px]:w-auto">
              <Button asChild size="lg" className="w-full">
                <Link to="/agendamento">
                  <CalendarDays />
                  Agendar avaliação
                </Link>
              </Button>
            </Magnetic>
            <Magnetic className="w-full min-[460px]:w-auto">
              <Button asChild size="lg" variant="outline" className="w-full">
                <a href={clinicWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="size-[18px] text-gold" />
                  WhatsApp
                </a>
              </Button>
            </Magnetic>
          </motion.div>

          <motion.ul variants={rise} className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-pearl/70">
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
        </motion.div>

        <HeroVisual show={done} />
      </div>

      <motion.a
        href="#numeros"
        initial={{ opacity: 0 }}
        animate={{ opacity: done ? 1 : 0 }}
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
