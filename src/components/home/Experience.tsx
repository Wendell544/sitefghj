import { StaggerGroup, StaggerItem } from '@/components/effects/Reveal'
import { GoldItalic, SectionHeading } from '@/components/layout/SectionHeading'

const STEPS = [
  {
    title: 'Avaliação completa',
    text: 'Escutamos seus desejos e examinamos dentes, gengiva e mordida com toda a atenção que o seu sorriso merece.',
  },
  {
    title: 'Planejamento do sorriso',
    text: 'Fotografias e planejamento estético personalizado para prever o resultado e decidir cada detalhe com você.',
  },
  {
    title: 'Execução precisa',
    text: 'Técnicas modernas e materiais de alta performance, com conforto, biossegurança e cuidado em cada etapa.',
  },
  {
    title: 'Acompanhamento',
    text: 'Orientações e manutenções para que o seu novo sorriso permaneça bonito e saudável por muitos anos.',
  },
]

export function Experience() {
  return (
    <section className="relative overflow-hidden border-y border-gold/10 bg-navy-950/50 py-24 sm:py-32">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgb(201_168_106/0.08),transparent_70%)]"
      />
      <div className="container-lux relative">
        <SectionHeading
          eyebrow="A experiência Dental Clin"
          title={
            <>
              Um cuidado pensado <GoldItalic>do início ao fim</GoldItalic>
            </>
          }
          description="Mais do que tratar dentes, cuidamos de pessoas. Cada etapa é conduzida com transparência, conforto e foco total no seu bem-estar."
        />
        <StaggerGroup className="relative mt-16 grid gap-10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-8" stagger={0.14}>
          <div
            aria-hidden
            className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent lg:block"
          />
          {STEPS.map((step, i) => (
            <StaggerItem key={step.title} className="relative flex flex-col items-center text-center lg:items-start lg:text-left">
              <span className="relative grid size-14 place-items-center rounded-full border border-gold/50 bg-navy-900 font-display text-xl font-semibold italic text-gold-light shadow-[0_0_30px_rgb(201_168_106/0.25)]">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-6 font-display text-[1.75rem] font-semibold leading-tight text-pearl">{step.title}</h3>
              <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-muted-foreground">{step.text}</p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  )
}
