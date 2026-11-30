import { Link } from 'react-router'
import { CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { WhatsAppIcon } from '@/components/brand/icons'
import { FloatingElements, GoldDust } from '@/components/effects/FloatingElements'
import { Reveal } from '@/components/effects/Reveal'
import { Magnetic } from '@/components/effects/Magnetic'
import { Eyebrow, GoldItalic } from '@/components/layout/SectionHeading'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'

export function FinalCta({
  title,
  description = 'Agende sua avaliação e descubra, com transparência, o melhor caminho para o seu novo sorriso.',
}: {
  title?: React.ReactNode
  description?: string
}) {
  return (
    <section className="relative px-4 pb-24 pt-8 sm:pb-32">
      <Reveal className="container-lux !px-0">
        <div className="border-gold-gradient relative isolate overflow-hidden rounded-[2.25rem] bg-[radial-gradient(ellipse_80%_80%_at_50%_0%,#2a3452_0%,#141b2e_55%,#0b0f1a_100%)] px-6 py-20 text-center sm:px-12 sm:py-24">
          <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-gold/20 blur-[90px]" />
          <FloatingElements preset="section" className="-z-10" />
          <GoldDust count={18} className="-z-10" />
          <Eyebrow className="justify-center">Agende sua avaliação</Eyebrow>
          <h2 className="mx-auto mt-6 max-w-3xl text-balance text-[2.5rem] font-medium leading-[1.04] text-pearl sm:text-6xl">
            {title ?? (
              <>
                Pronto para conquistar o <GoldItalic>sorriso dos seus sonhos</GoldItalic>?
              </>
            )}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[15.5px] leading-relaxed text-muted-foreground sm:text-lg">
            {description}
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Magnetic className="w-full sm:w-auto">
              <Button asChild size="lg" className="w-full">
                <Link to="/agendamento">
                  <CalendarDays />
                  Agendar avaliação
                </Link>
              </Button>
            </Magnetic>
            <Magnetic className="w-full sm:w-auto">
              <Button asChild size="lg" variant="outline" className="w-full">
                <a href={clinicWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="size-[18px] text-gold" />
                  Falar no WhatsApp
                </a>
              </Button>
            </Magnetic>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
