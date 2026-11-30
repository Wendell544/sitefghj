import { useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { gsap, useGSAP, hasFinePointer, prefersReducedMotion } from '@/site/motion/gsap'
import { Reveal } from '@/site/motion/reveal'
import { Partnership } from '@/site/home/Partnership'
import { PageIntro } from '@/site/ui/PageIntro'
import { Button } from '@/site/ui/Button'
import { TreatmentArt } from '@/site/ui/TreatmentArt'
import { TREATMENTS } from '@/data/treatments'
import { useSeo } from '@/hooks/useSeo'
import { cn } from '@/lib/utils'

const slugFromHash = (hash: string) => decodeURIComponent(hash.replace(/^#/, '')) || null

export default function Treatments() {
  useSeo('/tratamentos')
  const { hash } = useLocation()
  const [open, setOpen] = useState<string | null>(() => slugFromHash(hash))
  // Chegou um novo #tratamento com a página já aberta: abre o item (ajuste durante a renderização)
  const [lastHash, setLastHash] = useState(hash)
  if (hash !== lastHash) {
    setLastHash(hash)
    if (slugFromHash(hash)) setOpen(slugFromHash(hash))
  }

  return (
    <div data-page="/tratamentos">
      <PageIntro
        label="Tratamentos"
        title={
          <>
            Tratamentos que <em className="text-gold">transformam</em> sorrisos.
          </>
        }
        description="Da prevenção às lentes de porcelana e à cirurgia ortognática: escolha um tratamento para ver como funciona, para quem é indicado e os benefícios."
      />
      <TreatmentList open={open} onToggle={(slug) => setOpen((cur) => (cur === slug ? null : slug))} />
      <Partnership />
    </div>
  )
}

function TreatmentList({ open, onToggle }: { open: string | null; onToggle: (slug: string) => void }) {
  const ref = useRef<HTMLElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState<number | null>(null)
  const [fine] = useState(() => hasFinePointer() && !prefersReducedMotion())

  // Prévia que segue o mouse (só computador): transform com inércia via quickTo
  useGSAP(
    () => {
      const el = previewRef.current
      if (!el || !fine) return
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' })
      const rTo = gsap.quickTo(el, 'rotation', { duration: 0.8, ease: 'power3.out' })
      let lastX = 0
      const move = (e: PointerEvent) => {
        xTo(e.clientX + 36)
        yTo(e.clientY - 150)
        rTo(Math.max(-8, Math.min(8, (e.clientX - lastX) * 0.4)))
        lastX = e.clientX
      }
      window.addEventListener('pointermove', move, { passive: true })
      return () => window.removeEventListener('pointermove', move)
    },
    { scope: ref },
  )

  return (
    <section ref={ref} data-scene="field" className="relative bg-navy-900 pb-24 text-pearl sm:pb-36" aria-label="Lista de tratamentos">
      <div className="site-container">
        <Reveal as="ul" stagger={0.05} y={30} className="treat-list border-t border-pearl/10">
          {TREATMENTS.map((t, i) => {
            const isOpen = open === t.slug
            return (
              <li key={t.slug} id={t.slug} data-open={isOpen} className="treat-row scroll-mt-28 border-b border-pearl/10">
                <h2>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`painel-${t.slug}`}
                    onClick={() => onToggle(t.slug)}
                    onPointerEnter={() => setHovered(i)}
                    onPointerLeave={() => setHovered(null)}
                    className="treat-row__head grid w-full grid-cols-[2.4rem_1fr_auto] items-center gap-3 py-7 text-left sm:grid-cols-[4rem_1fr_auto] sm:gap-6 sm:py-10"
                  >
                    <span className="label-caps text-[0.62rem] text-gold">{String(i + 1).padStart(2, '0')}</span>
                    <span className="treat-row__name font-display text-[clamp(1.85rem,5.2vw,4.8rem)] leading-[1.02] tracking-[-0.02em]">{t.name}</span>
                    <span
                      aria-hidden
                      className={cn(
                        'relative grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,color,rotate] duration-500 ease-[var(--ease-out-expo)]',
                        isOpen ? 'rotate-45 bg-gold text-navy-900' : 'bg-pearl/[0.06] text-pearl',
                      )}
                    >
                      <span className="absolute h-px w-4 bg-current" />
                      <span className="absolute h-4 w-px bg-current" />
                    </span>
                  </button>
                </h2>
                <div id={`painel-${t.slug}`} role="region" aria-label={t.name} className="acc-panel">
                  <div>
                    <div className="grid gap-10 pb-12 sm:pl-[5.5rem] lg:grid-cols-[1.2fr_0.8fr] lg:gap-16 lg:pb-16">
                      <div>
                        <p className="max-w-2xl text-lg leading-relaxed text-pearl/75">{t.description}</p>
                        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                          {t.benefits.map((b) => (
                            <li key={b} className="flex gap-3 text-pearl/80">
                              <span aria-hidden className="mt-[0.65em] h-px w-4 shrink-0 bg-gold" />
                              {b}
                            </li>
                          ))}
                        </ul>
                        <p className="mt-8 max-w-2xl rounded-2xl bg-pearl/[0.04] p-5 text-sm leading-relaxed text-pearl/70">
                          <span className="label-caps mb-2 block text-[0.6rem] text-gold">Indicado para</span>
                          {t.indications}
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                          <Button to={`/agendamento?tratamento=${t.slug}`} magnetic>
                            Agendar avaliação
                          </Button>
                        </div>
                      </div>
                      <div className="mx-auto w-full max-w-[20rem] rounded-[1.75rem] bg-navy-800 p-6 lg:max-w-[24rem]">
                        <TreatmentArt slug={t.slug} />
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </Reveal>
      </div>

      {fine && (
        <div
          ref={previewRef}
          aria-hidden
          className="treat-preview pointer-events-none fixed left-0 top-0 z-30 hidden size-72 rounded-[1.75rem] bg-navy-800 p-6 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)] lg:block"
          data-visible={hovered !== null && open !== TREATMENTS[hovered]?.slug}
        >
          {TREATMENTS.map((t, i) => (
            <div key={t.slug} className="treat-preview__art absolute inset-6" data-active={hovered === i}>
              <TreatmentArt slug={t.slug} />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
