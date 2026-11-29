import { Link } from 'react-router'
import { ArrowUpRight, AtSign, Clock, Lock, MapPin, Phone } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { InstagramIcon, WhatsAppIcon } from '@/components/brand/icons'
import { NAV_LINKS } from '@/components/layout/nav-links'
import { CLINIC } from '@/lib/clinic'
import { clinicWhatsAppUrl } from '@/lib/whatsapp'

const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden border-t border-gold/15 bg-navy-950">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_120%,rgb(201_168_106/0.14),transparent_70%)]"
      />
      <div className="container-lux grid gap-12 py-16 sm:py-20 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr_1fr]">
        <div className="flex flex-col gap-6">
          <Link to="/" aria-label="Dental Clin — página inicial" className="w-fit">
            <Logo size="md" />
          </Link>
          <p className="max-w-sm font-display text-xl italic leading-snug text-pearl/80">“{CLINIC.slogan}”</p>
          <div className="flex gap-3">
            <SocialLink href={clinicWhatsAppUrl()} label="WhatsApp">
              <WhatsAppIcon className="size-[18px]" />
            </SocialLink>
            <SocialLink href={CLINIC.instagramUrl} label="Instagram">
              <InstagramIcon className="size-[18px]" />
            </SocialLink>
            <SocialLink href={CLINIC.threadsUrl} label="Threads">
              <AtSign className="size-[18px]" />
            </SocialLink>
          </div>
        </div>

        <div>
          <h3 className="eyebrow mb-5 font-sans">Navegação</h3>
          <ul className="grid gap-3 text-[15px]">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-pearl/70 transition hover:text-gold-light">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/agendamento" className="text-pearl/70 transition hover:text-gold-light">
                Agendamento
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="eyebrow mb-5 font-sans">Contato</h3>
          <ul className="grid gap-4 text-[15px] text-pearl/75">
            <li>
              <a
                href={clinicWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-start gap-3 transition hover:text-gold-light"
              >
                <Phone className="mt-0.5 size-4 shrink-0 text-gold" />
                <span>
                  {CLINIC.whatsappDisplay}
                  <span className="block text-xs text-muted-foreground">WhatsApp</span>
                </span>
              </a>
            </li>
            <li>
              <a
                href={CLINIC.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-3 transition hover:text-gold-light"
              >
                <InstagramIcon className="mt-0.5 size-4 shrink-0 text-gold" />@{CLINIC.instagramHandle}
              </a>
            </li>
            <li className="inline-flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
              <span>
                {CLINIC.address && <span className="block">{CLINIC.address}</span>}
                {CLINIC.cityState}
              </span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="eyebrow mb-5 font-sans">Horários</h3>
          <ul className="grid gap-3 text-[15px]">
            {CLINIC.hours.map((h) => (
              <li key={h.label} className="flex items-center justify-between gap-4 border-b border-gold/10 pb-3">
                <span className="inline-flex items-center gap-3 text-pearl/75">
                  <Clock className="size-4 text-gold" />
                  {h.label}
                </span>
                <span className={h.open ? 'text-pearl' : 'text-muted-foreground'}>{h.value}</span>
              </li>
            ))}
          </ul>
          <Link
            to="/agendamento"
            className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gold-light"
          >
            Agendar avaliação
            <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none select-none text-center font-display text-[22vw] font-semibold italic leading-[0.8] text-transparent [-webkit-text-stroke:1px_rgb(201_168_106/0.12)] lg:text-[16rem]"
      >
        Dental Clin
      </div>

      <div className="border-t border-gold/10">
        <div className="container-lux flex flex-col items-center justify-between gap-3 py-6 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
          <p>
            © {YEAR} {CLINIC.fullName}. Todos os direitos reservados.
          </p>
          <p>
            Responsável técnico: {CLINIC.doctor}
            {CLINIC.cro ? ` · ${CLINIC.cro}` : ''}
          </p>
          <Link to="/admin" className="inline-flex items-center gap-1.5 transition hover:text-gold-light">
            <Lock className="size-3" />
            Área restrita
          </Link>
        </div>
      </div>
    </footer>
  )
}

function SocialLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="grid size-11 place-items-center rounded-full border border-gold/30 text-gold-light transition hover:-translate-y-0.5 hover:border-gold hover:bg-gold/10 hover:shadow-[0_0_24px_rgb(201_168_106/0.35)]"
    >
      {children}
    </a>
  )
}
