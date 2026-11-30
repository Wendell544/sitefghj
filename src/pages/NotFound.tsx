import { useLocation } from 'react-router'
import { Reveal, SplitReveal } from '@/site/motion/reveal'
import { Button } from '@/site/ui/Button'
import { useSeo } from '@/hooks/useSeo'

export default function NotFound() {
  useSeo({ title: 'Página não encontrada | Dental Clin', description: 'A página procurada não existe.', noindex: true })
  const { pathname } = useLocation()
  return (
    <div data-page={pathname}>
      <section data-scene="intro" className="relative isolate grid min-h-svh place-items-center overflow-hidden bg-navy-900 px-6 pb-16 pt-32 text-center text-pearl">
        <div aria-hidden className="page-intro-glow pointer-events-none absolute inset-0 -z-10" />
        <div>
          <SplitReveal as="p" trigger="enter" className="font-display text-[clamp(7rem,30vw,22rem)] leading-[0.85] tracking-[-0.04em]">
            4<em className="text-gold">0</em>4
          </SplitReveal>
          <Reveal trigger="enter" delay={0.35} y={24}>
            <h1 className="display-m mt-6">
              Esta página <em className="text-gold">não existe.</em>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-pearl/60">O endereço pode ter mudado. Que tal voltar para o início ou agendar sua avaliação?</p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Button to="/" magnetic>
                Voltar ao início
              </Button>
              <Button to="/agendamento" variant="outline" magnetic>
                Agendar avaliação
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
