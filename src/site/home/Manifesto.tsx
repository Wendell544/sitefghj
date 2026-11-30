import { Counter, Reveal, ScrubText } from '@/site/motion/reveal'
import { TREATMENTS } from '@/data/treatments'
import { CLINIC } from '@/lib/clinic'

const TEXT =
  'Cada sorriso é *único.* Por isso cada tratamento começa com escuta, planejamento digital e um cuidado *artesanal* com forma, cor e proporção — para que o resultado pareça seu, só que na sua *melhor versão.*'

/** Manifesto em fundo pérola: o texto "acende" palavra por palavra conforme a rolagem. */
export function Manifesto() {
  return (
    <section data-scene-cover className="relative z-10 -mt-8 rounded-t-[2.25rem] bg-pearl text-navy-900 sm:-mt-10 sm:rounded-t-[3rem]" aria-label="Nossa filosofia">
      <div className="site-container py-24 sm:py-36">
        <Reveal y={16} className="flex items-center gap-4">
          <span aria-hidden className="h-px w-10 bg-[var(--gold-ink)]" />
          <span className="label-caps text-[var(--gold-ink)]">Nossa filosofia</span>
        </Reveal>

        <ScrubText text={TEXT} className="display-m mt-10 max-w-[22ch] text-[clamp(2.1rem,5.4vw,5.2rem)] leading-[1.04] sm:mt-14" />

        <Reveal y={20} className="mt-12 flex items-center gap-4 sm:mt-16">
          <span aria-hidden className="grid size-12 place-items-center rounded-full bg-navy-900 font-display text-lg italic text-gold">K</span>
          <span>
            <span className="block font-semibold">{CLINIC.doctor}</span>
            <span className="block text-sm text-navy-900/60">{CLINIC.doctorTitle} · {CLINIC.cityState}</span>
          </span>
        </Reveal>

        <Reveal stagger={0.1} y={30} className="mt-20 grid gap-10 border-t border-navy-900/10 pt-12 sm:mt-28 sm:grid-cols-3">
          <div>
            <Counter value={CLINIC.stats.cases} suffix="+" className="font-display text-[clamp(3.4rem,7vw,6rem)] leading-none" />
            <p className="mt-3 max-w-[16rem] text-sm text-navy-900/65">casos de transformação publicados no Instagram da clínica</p>
          </div>
          <div>
            <Counter value={Math.floor(CLINIC.stats.followers / 100) * 100} suffix="+" className="font-display text-[clamp(3.4rem,7vw,6rem)] leading-none" />
            <p className="mt-3 max-w-[16rem] text-sm text-navy-900/65">pessoas acompanham o trabalho em @{CLINIC.instagramHandle}</p>
          </div>
          <div>
            <Counter value={TREATMENTS.length} className="font-display text-[clamp(3.4rem,7vw,6rem)] leading-none" />
            <p className="mt-3 max-w-[16rem] text-sm text-navy-900/65">tratamentos, da prevenção à cirurgia ortognática em ambiente hospitalar</p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
