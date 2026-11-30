import { useRef } from 'react'
import { motion } from 'framer-motion'
import { Armchair, Award, Camera, Eye, Gem, HeartHandshake, Hospital, ScanFace, ShieldCheck, Target } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { InstagramIcon } from '@/components/brand/icons'
import { ToothMark } from '@/components/brand/ToothMark'
import { PageHero } from '@/components/layout/PageHero'
import { Eyebrow, GoldItalic, SectionHeading } from '@/components/layout/SectionHeading'
import { Reveal, StaggerGroup, StaggerItem } from '@/components/effects/Reveal'
import { TiltCard } from '@/components/effects/TiltCard'
import { SpotlightCard } from '@/components/effects/Spotlight'
import { Photo } from '@/components/Photo'
import { FinalCta } from '@/components/home/FinalCta'
import { useParallax } from '@/hooks/useParallax'
import { useSeo } from '@/hooks/useSeo'
import { CLINIC } from '@/lib/clinic'
import { photo } from '@/lib/photos'

const PILLARS = [
  {
    icon: Target,
    title: 'Missão',
    text: 'Auxiliar pessoas a conquistarem um novo sorriso, renovando sua autoestima através de um trabalho de excelência.',
  },
  {
    icon: Eye,
    title: 'Visão',
    text: 'Ser referência em estética do sorriso no Sertão paraibano, reconhecida pela qualidade, pela ética e pelo cuidado com cada paciente.',
  },
  {
    icon: Award,
    title: 'Valores',
    text: 'Excelência técnica, ética e transparência, atendimento humanizado, respeito à individualidade e atualização constante.',
  },
]

const STRUCTURE = [
  { icon: Armchair, title: 'Ambiente acolhedor', text: 'Recepção confortável e consultório preparado para você se sentir à vontade do início ao fim.' },
  { icon: ShieldCheck, title: 'Biossegurança rigorosa', text: 'Protocolos de limpeza, desinfecção e esterilização de todos os instrumentais.' },
  { icon: Camera, title: 'Fotografia odontológica', text: 'Registro fotográfico profissional para planejar e acompanhar cada etapa do tratamento.' },
  { icon: ScanFace, title: 'Planejamento do sorriso', text: 'Análise estética facial e dental para prever o resultado com segurança.' },
  { icon: Gem, title: 'Materiais premium', text: 'Cerâmicas e resinas de alta performance para resultados naturais e duradouros.' },
  { icon: Hospital, title: 'Parceria hospitalar', text: `Cirurgia ortognática em parceria com equipe no ${CLINIC.partnerHospital}.` },
]

function DoctorArt() {
  return (
    <div className="relative grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_35%,#27324f_0%,#131a2c_55%,#0b0f1a_100%)]">
      <div aria-hidden className="absolute size-2/3 rounded-full bg-gold/15 blur-[60px]" />
      <div className="relative flex flex-col items-center text-center">
        <ToothMark className="h-24 w-20 drop-shadow-[0_0_20px_rgb(201_168_106/0.5)]" strokeWidth={1.6} />
        <span className="text-gold-gradient mt-6 font-display text-[5.5rem] font-medium italic leading-none">K</span>
        <span className="mt-3 text-[11px] font-bold uppercase tracking-[0.4em] text-pearl/60">Klefeson de Oliveira</span>
      </div>
    </div>
  )
}

export default function About() {
  useSeo('/sobre')
  const portraitRef = useRef<HTMLDivElement>(null)
  const y = useParallax(portraitRef, 30)
  const clinicPhotos = ['clinica-1', 'clinica-2', 'clinica-3'].filter((name) => photo(name))

  return (
    <>
      <PageHero
        eyebrow="Sobre a Dental Clin"
        title={
          <>
            Excelência, arte e <GoldItalic>cuidado humano</GoldItalic>
          </>
        }
        description={`Em ${CLINIC.cityState}, uma clínica criada para transformar sorrisos — e a forma como cada paciente se sente ao sorrir.`}
      />

      <section className="relative pb-24 pt-4 sm:pb-32">
        <div className="container-lux grid items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div ref={portraitRef} className="relative">
              <div aria-hidden className="absolute -inset-5 rounded-t-[999px] rounded-b-[2.5rem] border border-gold/15" />
              <motion.div
                style={{ y }}
                className="border-gold-gradient relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] shadow-[0_40px_100px_-40px_rgb(0_0_0/0.9)]"
              >
                <Photo name="dr-klefeson" alt={`${CLINIC.doctor}, ${CLINIC.doctorTitle}`} fallback={<DoctorArt />} />
              </motion.div>
              <div className="glass border-gold-gradient absolute -bottom-6 left-1/2 w-[85%] -translate-x-1/2 rounded-2xl px-5 py-4 text-center shadow-2xl">
                <p className="font-display text-2xl font-semibold text-pearl">{CLINIC.doctor}</p>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                  {CLINIC.doctorTitle}
                  {CLINIC.cro ? ` · ${CLINIC.cro}` : ''}
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="flex flex-col items-start pt-8 lg:pt-0">
            <Eyebrow>Quem cuida do seu sorriso</Eyebrow>
            <h2 className="mt-5 text-balance text-[2.45rem] font-medium leading-[1.04] text-pearl sm:text-5xl">
              Um olhar artístico para <GoldItalic>cada detalhe</GoldItalic>
            </h2>
            <div className="mt-6 grid gap-4 text-[15.5px] leading-relaxed text-muted-foreground sm:text-[17px]">
              <p>
                À frente da Dental Clin, o <span className="text-pearl">{CLINIC.doctor}</span> dedica-se à odontologia
                estética e restauradora, unindo precisão técnica, sensibilidade artística e um atendimento verdadeiramente
                humano.
              </p>
              <p>
                Seu trabalho — acompanhado por milhares de pessoas nas redes sociais — é guiado por um propósito simples:
                devolver a cada paciente a confiança de sorrir sem medo, com resultados naturais, harmônicos e duradouros.
              </p>
            </div>
            <blockquote className="relative mt-8 border-l-2 border-gold/60 pl-6">
              <p className="font-display text-2xl italic leading-snug text-pearl sm:text-[1.7rem]">“{CLINIC.slogan}”</p>
              <footer className="mt-3 text-sm font-semibold text-gold-light">— {CLINIC.doctor}</footer>
            </blockquote>
            <Button asChild variant="outline" size="lg" className="mt-9">
              <a href={CLINIC.instagramUrl} target="_blank" rel="noopener noreferrer">
                <InstagramIcon className="size-[18px] text-gold" />
                Acompanhe no Instagram
              </a>
            </Button>
          </Reveal>
        </div>
      </section>

      <section className="relative border-y border-gold/10 bg-navy-950/50 py-24 sm:py-32">
        <div className="container-lux">
          <SectionHeading
            eyebrow="Propósito"
            title={
              <>
                O que nos <GoldItalic>move</GoldItalic>
              </>
            }
          />
          <StaggerGroup className="mt-14 grid gap-5 md:grid-cols-3" stagger={0.12}>
            {PILLARS.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title} className="h-full">
                <TiltCard className="h-full rounded-[1.75rem]">
                  <SpotlightCard className="border-gold-gradient h-full rounded-[1.75rem] bg-gradient-to-b from-navy-700/50 to-navy-900/70 p-8 shadow-lux-sm transition-shadow duration-700 ease-lux hover:shadow-lux-lg">
                    <span className="grid size-12 place-items-center rounded-xl bg-gold-gradient text-navy">
                      <Icon className="size-6" strokeWidth={1.7} />
                    </span>
                    <h3 className="mt-6 font-display text-3xl font-semibold text-pearl">{title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{text}</p>
                  </SpotlightCard>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="relative overflow-x-clip py-24 sm:py-32">
        <div className="container-lux">
          <SectionHeading
            eyebrow="Estrutura"
            title={
              <>
                Pensada para o seu <GoldItalic>conforto</GoldItalic>
              </>
            }
            description="Cada detalhe da clínica foi planejado para oferecer segurança, tecnologia e uma experiência acolhedora."
          />

          {clinicPhotos.length > 0 && (
            <StaggerGroup className="mt-14 grid gap-4 sm:grid-cols-3">
              {clinicPhotos.map((name, i) => (
                <StaggerItem
                  key={name}
                  className={`border-gold-gradient overflow-hidden rounded-[1.5rem] ${i === 0 ? 'sm:col-span-2 sm:row-span-2' : ''}`}
                >
                  <Photo name={name} alt={`Estrutura da ${CLINIC.name} — foto ${i + 1}`} className="aspect-[4/3] h-full" fallback={null} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}

          <StaggerGroup className="mt-14 grid gap-px overflow-hidden rounded-[1.75rem] border border-gold/15 bg-gold/15 sm:grid-cols-2 lg:grid-cols-3" stagger={0.08}>
            {STRUCTURE.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title} className="group bg-navy-900 transition-colors duration-700 ease-lux hover:bg-navy-800">
                <SpotlightCard edge={false} size={360} className="h-full overflow-hidden p-8">
                  <Icon className="size-7 text-gold transition-[scale,rotate] duration-700 ease-lux group-hover:-rotate-6 group-hover:scale-110" strokeWidth={1.5} />
                  <h3 className="mt-5 font-display text-2xl font-semibold text-pearl">{title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{text}</p>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <Reveal className="mt-16 flex flex-col items-center gap-4 text-center">
            <HeartHandshake className="size-8 text-gold" strokeWidth={1.4} />
            <p className="max-w-2xl font-display text-2xl italic text-pearl/90 sm:text-3xl">
              “Cuidar de um sorriso é cuidar de uma história.”
            </p>
          </Reveal>
        </div>
      </section>

      <FinalCta />
    </>
  )
}
