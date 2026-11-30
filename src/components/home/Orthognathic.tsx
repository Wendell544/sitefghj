import { Link } from 'react-router'
import { ArrowRight, Hospital, ScanFace } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Reveal } from '@/components/effects/Reveal'
import { SpotlightCard } from '@/components/effects/Spotlight'
import { Eyebrow, GoldItalic } from '@/components/layout/SectionHeading'
import { CLINIC } from '@/lib/clinic'

const ITEMS = ['Avanço de maxila', 'Recuo de mandíbula', 'Reposicionamento do mento', 'Correção de assimetrias']

export function Orthognathic() {
  return (
    <section className="relative py-8 sm:py-12">
      <div className="container-lux">
        <Reveal>
          <div className="border-gold-gradient relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy-700/70 via-navy-800/70 to-navy-950 p-8 sm:p-12 lg:p-16">
            <div aria-hidden className="absolute -right-24 -top-24 size-96 rounded-full bg-gold/10 blur-3xl" />
            <svg aria-hidden viewBox="0 0 200 200" className="absolute -bottom-10 -right-10 size-80 text-gold/10 lg:size-[26rem]" fill="none" stroke="currentColor">
              {Array.from({ length: 7 }, (_, i) => (
                <circle key={i} cx="100" cy="100" r={20 + i * 12} strokeWidth="0.6" />
              ))}
            </svg>
            <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <Eyebrow>Parceria hospitalar</Eyebrow>
                <h2 className="mt-5 text-balance text-[2.3rem] font-medium leading-[1.05] text-pearl sm:text-5xl">
                  Cirurgia ortognática com <GoldItalic>planejamento 3D</GoldItalic>
                </h2>
                <p className="mt-5 max-w-2xl text-[15.5px] leading-relaxed text-muted-foreground sm:text-lg">
                  Correção das bases ósseas da face para devolver função, respiração e harmonia ao rosto — com preparo
                  ortodôntico, planejamento virtual e cirurgia realizada em parceria com equipe hospitalar no{' '}
                  <span className="text-pearl">{CLINIC.partnerHospital}</span>.
                </p>
                <ul className="mt-7 flex flex-wrap gap-2.5">
                  {ITEMS.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-gold/30 bg-gold/[0.06] px-4 py-2 text-[13px] font-semibold text-gold-light"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
                <Button asChild size="lg" className="mt-9">
                  <Link to="/tratamentos#cirurgia-ortognatica">
                    Conhecer o tratamento <ArrowRight />
                  </Link>
                </Button>
              </div>
              <div className="grid gap-4">
                {[
                  { icon: ScanFace, title: 'Planejamento virtual', text: 'Simulação 3D das bases ósseas antes da cirurgia.' },
                  { icon: Hospital, title: 'Ambiente hospitalar', text: `Equipe multidisciplinar no ${CLINIC.partnerHospital}.` },
                ].map(({ icon: Icon, title, text }) => (
                  <SpotlightCard key={title} className="glass lift flex items-start gap-4 rounded-2xl border border-gold/15 p-5">
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-gold-gradient text-navy">
                      <Icon className="size-6" strokeWidth={1.7} />
                    </span>
                    <span>
                      <span className="block font-display text-xl font-semibold text-pearl">{title}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{text}</span>
                    </span>
                  </SpotlightCard>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
