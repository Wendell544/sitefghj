import { Reveal, SplitReveal } from '@/site/motion/reveal'
import { Button } from '@/site/ui/Button'
import { TreatmentArt } from '@/site/ui/TreatmentArt'
import { CLINIC } from '@/lib/clinic'

/** Faixa da parceria hospitalar (cirurgia ortognática) */
export function Partnership() {
  return (
    <section data-scene-cover className="relative overflow-hidden bg-pearl py-24 text-navy-900 sm:py-36" aria-labelledby="parceria-titulo">
      <div className="site-container grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <Reveal y={16} className="flex items-center gap-4">
            <span aria-hidden className="h-px w-10 bg-[var(--gold-ink)]" />
            <span className="label-caps text-[var(--gold-ink)]">Cirurgia ortognática</span>
          </Reveal>
          <SplitReveal id="parceria-titulo" className="display-l mt-7">
            Em parceria com o <em className="text-[var(--gold-ink)]">{CLINIC.partnerHospital}.</em>
          </SplitReveal>
          <Reveal y={24} className="mt-8 max-w-xl">
            <p className="text-lg leading-relaxed text-navy-900/70">
              Para corrigir as bases ósseas da face, o tratamento integra preparo ortodôntico, planejamento virtual 3D e a cirurgia em
              ambiente hospitalar, com equipe multidisciplinar.
            </p>
            <div className="mt-8">
              <Button to="/agendamento?tratamento=cirurgia-ortognatica" variant="dark" magnetic>
                Quero uma avaliação
              </Button>
            </div>
          </Reveal>
        </div>
        <Reveal y={40} className="mx-auto w-full max-w-md rounded-[2rem] bg-navy-900 p-8">
          <TreatmentArt slug="cirurgia-ortognatica" />
        </Reveal>
      </div>
    </section>
  )
}
