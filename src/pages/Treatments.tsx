import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { ArrowRight, CalendarDays, Check, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { WhatsAppIcon } from '@/components/brand/icons'
import { PageHero } from '@/components/layout/PageHero'
import { GoldItalic, SectionHeading } from '@/components/layout/SectionHeading'
import { StaggerGroup, StaggerItem, Reveal } from '@/components/effects/Reveal'
import { TreatmentCard } from '@/components/TreatmentCard'
import { FinalCta } from '@/components/home/FinalCta'
import { TREATMENTS, findTreatment, type Treatment } from '@/data/treatments'
import { FAQ } from '@/data/faq'
import { useSeo } from '@/hooks/useSeo'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'

export default function Treatments() {
  useSeo('/tratamentos')
  const { hash } = useLocation()
  const [selected, setSelected] = useState<Treatment | null>(null)

  // "Saiba mais" na home leva para /tratamentos#slug: rola até o card e abre os detalhes
  useEffect(() => {
    const treatment = findTreatment(decodeURIComponent(hash.replace('#', '')))
    if (!treatment) return
    const scroll = window.setTimeout(() => {
      document.getElementById(treatment.slug)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 450)
    const open = window.setTimeout(() => setSelected(treatment), 1100)
    return () => {
      window.clearTimeout(scroll)
      window.clearTimeout(open)
    }
  }, [hash])

  return (
    <>
      <PageHero
        eyebrow="Tratamentos"
        title={
          <>
            Tratamentos que <GoldItalic>transformam</GoldItalic> sorrisos
          </>
        }
        description="Odontologia estética e restauradora com planejamento individual, materiais de alta performance e o cuidado que você merece em cada detalhe."
      />

      <section className="relative pb-24 pt-6 sm:pb-32">
        <div className="container-lux">
          <StaggerGroup className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4" stagger={0.07}>
            {TREATMENTS.map((t, i) => (
              <StaggerItem key={t.slug} id={t.slug} className="h-full scroll-mt-32">
                <TreatmentCard treatment={t} index={i}>
                  <div className="grid grid-cols-2 gap-2">
                    <Button size="sm" onClick={() => setSelected(t)} variant="outline" className="px-3">
                      <Info />
                      Detalhes
                    </Button>
                    <Button asChild size="sm" className="px-3">
                      <Link to={`/agendamento?tratamento=${t.slug}`} aria-label={`Agendar ${t.name}`}>
                        Agendar <ArrowRight />
                      </Link>
                    </Button>
                  </div>
                </TreatmentCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="relative border-y border-gold/10 bg-navy-950/50 py-24 sm:py-32">
        <div className="container-lux grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <SectionHeading
            align="left"
            eyebrow="Dúvidas frequentes"
            title={
              <>
                Tudo o que você precisa <GoldItalic>saber</GoldItalic>
              </>
            }
            description="Não encontrou sua dúvida? Fale com a nossa equipe pelo WhatsApp — teremos prazer em ajudar."
          />
          <Reveal delay={0.1}>
            <Accordion type="single" collapsible className="border-t border-gold/15">
              {FAQ.map((item, i) => (
                <AccordionItem key={item.q} value={`faq-${i}`}>
                  <AccordionTrigger>{item.q}</AccordionTrigger>
                  <AccordionContent>{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      <div className="pt-24 sm:pt-32">
        <FinalCta />
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          {selected && <TreatmentDetails treatment={selected} />}
        </DialogContent>
      </Dialog>
    </>
  )
}

function TreatmentDetails({ treatment }: { treatment: Treatment }) {
  const Icon = treatment.icon
  return (
    <>
      <DialogHeader>
        <span className="mb-3 grid size-14 place-items-center rounded-2xl border border-gold/35 bg-gradient-to-br from-gold/20 to-transparent text-gold-light">
          <Icon className="size-6" strokeWidth={1.6} />
        </span>
        <DialogTitle className="text-4xl">{treatment.name}</DialogTitle>
        <DialogDescription className="text-[15px] leading-relaxed">{treatment.description}</DialogDescription>
      </DialogHeader>

      <div>
        <h3 className="eyebrow font-sans">Benefícios</h3>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {treatment.benefits.map((b) => (
            <li key={b} className="flex items-start gap-3 text-[15px] text-pearl/85">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold-gradient text-navy">
                <Check className="size-3" strokeWidth={3} />
              </span>
              {b}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-gold/15 bg-white/[0.02] p-5">
        <h3 className="eyebrow font-sans">Indicado para</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-pearl/80">{treatment.indications}</p>
        <p className="mt-3 text-xs text-muted-foreground">
          A indicação final é sempre definida após avaliação clínica individual.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg" className="sm:flex-1">
          <Link to={`/agendamento?tratamento=${treatment.slug}`}>
            <CalendarDays />
            Agendar este tratamento
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="sm:flex-1">
          <a
            href={clinicWhatsAppUrl(`Olá, Dental Clin! Gostaria de saber mais sobre ${treatment.name}.`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon className="size-4 text-gold" />
            Tirar dúvidas
          </a>
        </Button>
      </div>
    </>
  )
}
