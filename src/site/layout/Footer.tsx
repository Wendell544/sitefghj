import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '@/site/motion/gsap'
import { SiteLink } from '@/site/motion/PageTransition'
import { Brand, NAV } from '@/site/layout/Header'
import { Button } from '@/site/ui/Button'
import { WhatsAppIcon, InstagramIcon } from '@/components/brand/icons'
import { CLINIC } from '@/lib/clinic'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'

const YEAR = new Date().getFullYear()

/**
 * Rodapé: chamada final, contatos, horários e o letreiro gigante "Dental Clin"
 * que sobe conforme a página chega ao fim (scrub — só transform).
 */
export function Footer() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.fromTo(
        '[data-wordmark] span',
        { yPercent: 70 },
        {
          yPercent: 0,
          ease: 'none',
          stagger: 0.04,
          scrollTrigger: { trigger: '[data-wordmark]', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 },
        },
      )
    },
    { scope: ref },
  )

  return (
    <footer ref={ref} data-scene="drift" className="relative overflow-hidden bg-navy-950 text-pearl">
      <div className="site-container grid gap-14 pt-24 sm:pt-32 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="label-caps text-gold">Dental Clin · {CLINIC.cityState}</p>
          <p className="mt-6 max-w-xl font-display text-[clamp(2.4rem,5.4vw,4.6rem)] leading-[0.98] tracking-[-0.02em]">
            Pronto para conhecer o seu <em className="text-gold">novo sorriso</em>?
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button to="/agendamento" size="lg" magnetic>
              Agendar avaliação
            </Button>
            <Button href={clinicWhatsAppUrl()} variant="outline" size="lg" icon={<WhatsAppIcon className="size-4" />} magnetic>
              WhatsApp
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
          <div>
            <p className="label-caps text-[0.62rem] text-pearl/45">Navegue</p>
            <ul className="mt-5 grid gap-3">
              {NAV.map((item) => (
                <li key={item.to}>
                  <SiteLink to={item.to} className="link-u text-pearl/80 hover:text-pearl">
                    {item.label}
                  </SiteLink>
                </li>
              ))}
              <li>
                <SiteLink to="/agendamento" className="link-u text-pearl/80 hover:text-pearl">
                  Agendamento
                </SiteLink>
              </li>
            </ul>
          </div>
          <div>
            <p className="label-caps text-[0.62rem] text-pearl/45">Contato</p>
            <ul className="mt-5 grid gap-3 text-pearl/80">
              <li>
                <a href={clinicWhatsAppUrl()} target="_blank" rel="noopener noreferrer" className="link-u inline-flex items-center gap-2 hover:text-pearl">
                  <WhatsAppIcon className="size-3.5 text-gold" />
                  {CLINIC.whatsappDisplay}
                </a>
              </li>
              <li>
                <a href={CLINIC.instagramUrl} target="_blank" rel="noopener noreferrer" className="link-u inline-flex items-center gap-2 hover:text-pearl">
                  <InstagramIcon className="size-3.5 text-gold" />@{CLINIC.instagramHandle}
                </a>
              </li>
              <li>{CLINIC.address || CLINIC.cityState}</li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1 lg:col-span-2 xl:col-span-1">
            <p className="label-caps text-[0.62rem] text-pearl/45">Horários</p>
            <ul className="mt-5 grid gap-3 text-pearl/80">
              {CLINIC.hours.map((h) => (
                <li key={h.label} className="flex justify-between gap-4 xl:block">
                  <span>{h.label}</span>
                  <span className="text-pearl/50 xl:block">{h.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="site-container mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-pearl/10 py-6 text-xs text-pearl/45">
        <Brand className="scale-90 origin-left" />
        <p>
          {CLINIC.doctor} · {CLINIC.doctorTitle}
          {CLINIC.cro ? ` · ${CLINIC.cro}` : ''}
        </p>
        <p>
          © {YEAR} {CLINIC.name}. Todos os direitos reservados ·{' '}
          <a href={`${import.meta.env.BASE_URL}admin`} className="link-u hover:text-pearl/80">
            Área restrita
          </a>
        </p>
      </div>

      {/* Palco do 3D ("contato final"): as partículas voltam e o dente de cristal se remonta
          logo acima do letreiro. Só ganha altura com a cena ligada. */}
      <div aria-hidden className="footer-stage" data-scene="assemble" data-scene-anchor="footer" />

      <p data-wordmark aria-hidden className="footer-wordmark select-none overflow-hidden whitespace-nowrap text-center font-display leading-[0.8]">
        {Array.from('Dental Clin').map((ch, i) => (
          <span key={i} className={ch === ' ' ? 'inline-block w-[0.18em]' : i > 6 ? 'inline-block italic text-gold/90' : 'inline-block'}>
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </p>
    </footer>
  )
}
