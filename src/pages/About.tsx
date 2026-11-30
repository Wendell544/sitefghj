import { Reveal, ScrubText, SplitReveal } from '@/site/motion/reveal'
import { PageIntro } from '@/site/ui/PageIntro'
import { Doctor } from '@/site/home/Doctor'
import { Partnership } from '@/site/home/Partnership'
import { useSeo } from '@/hooks/useSeo'
import { photo } from '@/lib/photos'

const VALUES = [
  {
    title: 'Planejamento antes de tudo',
    text: 'Cada caso começa com diagnóstico, fotografias e estudo do sorriso. Nada é feito no improviso — você vê o plano antes de começar.',
  },
  {
    title: 'Naturalidade',
    text: 'Dentes que combinam com o seu rosto, sua idade e sua personalidade: bonitos, sem parecer artificiais.',
  },
  {
    title: 'Acolhimento',
    text: 'Tempo para ouvir, explicar e acompanhar. Você entende cada etapa e decide com segurança e tranquilidade.',
  },
]

const CLINIC_PHOTOS = ['clinica-1', 'clinica-2', 'clinica-3'].map((name) => ({ name, src: photo(name) })).filter((p) => p.src)

export default function About() {
  useSeo('/sobre')
  return (
    <div data-page="/sobre">
      <PageIntro
        label="Sobre"
        title={
          <>
            Excelência, arte e <em className="text-gold">cuidado</em> em cada sorriso.
          </>
        }
        description="Na Dental Clin, técnica, sensibilidade estética e acolhimento caminham juntos — do planejamento ao último polimento."
      />

      <Doctor cta="booking" />

      <section data-scene-cover className="bg-pearl py-24 text-navy-900 sm:py-36" aria-labelledby="valores-titulo">
        <div className="site-container">
          <Reveal y={16} className="flex items-center gap-4">
            <span aria-hidden className="h-px w-10 bg-[var(--gold-ink)]" />
            <span className="label-caps text-[var(--gold-ink)]">O que nos guia</span>
          </Reveal>
          <SplitReveal id="valores-titulo" className="display-l mt-7 max-w-4xl">
            Três princípios em <em className="text-[var(--gold-ink)]">cada atendimento.</em>
          </SplitReveal>
          <Reveal stagger={0.1} y={40} className="mt-16 grid gap-5 lg:grid-cols-3">
            {VALUES.map((v, i) => (
              <article key={v.title} data-tilt="7" className="value-card relative flex overflow-hidden min-h-[18rem] flex-col rounded-[1.75rem] bg-navy-900/[0.04] p-8 sm:p-10">
                <span className="font-display text-6xl leading-none text-[var(--gold-ink)]">0{i + 1}</span>
                <h3 className="mt-auto pt-10 font-display text-3xl">{v.title}</h3>
                <p className="mt-3 leading-relaxed text-navy-900/65">{v.text}</p>
              </article>
            ))}
          </Reveal>
        </div>
      </section>

      {CLINIC_PHOTOS.length > 0 && (
        <section data-scene="drift" className="bg-navy-900 py-24 text-pearl sm:py-36" aria-labelledby="clinica-titulo">
          <div className="site-container">
            <SplitReveal id="clinica-titulo" className="display-l">
              Um espaço pensado para o seu <em className="text-gold">conforto.</em>
            </SplitReveal>
            <Reveal stagger={0.1} y={50} className="mt-14 grid gap-5 sm:grid-cols-3">
              {CLINIC_PHOTOS.map((p) => (
                <div key={p.name} data-tilt="6" className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-navy-800">
                  <img
                    src={p.src}
                    alt="Estrutura da clínica Dental Clin"
                    data-parallax="0.08"
                    className="h-full w-full scale-[1.18] object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      <section data-scene="orbit" className="bg-navy-950 py-24 text-pearl sm:py-36" aria-label="Nosso compromisso">
        <div className="site-container">
          <ScrubText
            text="Mais do que dentes bonitos: *sorrisos* que combinam com quem você é — e que você tem orgulho de mostrar todos os *dias.*"
            className="display-m max-w-[20ch] text-[clamp(2.1rem,5.2vw,5rem)] leading-[1.04]"
          />
        </div>
      </section>

      <Partnership />
    </div>
  )
}
